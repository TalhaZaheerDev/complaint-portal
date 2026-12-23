import { Router } from 'express';
import { query, withTransaction } from '../config/db.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { dueDateFor, SLA_HOURS } from '../utils/sla.js';

const router = Router();
router.use(authenticate);

// Reject non-numeric ids early (otherwise Postgres throws a 500)
router.param('id', (req, res, next, id) =>
  /^\d+$/.test(id) ? next() : res.status(400).json({ message: 'Invalid id' }));

const PRIORITIES = Object.keys(SLA_HOURS);
const STATUSES = ['pending', 'assigned', 'in_progress', 'resolved'];
const MAX_TITLE_LENGTH = 150;
const MIN_RESOLUTION_NOTE_LENGTH = 10;

// The workflow: which status can move to which
const TRANSITIONS = {
  assigned: ['in_progress'],
  in_progress: ['resolved'],
  resolved: ['in_progress'], // reopen
};

// One SELECT reused by list and detail. is_overdue is computed here.
const SELECT = `
  SELECT c.id, c.title, c.description, c.priority, c.status,
         c.due_at, c.created_at, c.updated_at, c.resolved_at,
         c.resident_id, c.assigned_to, c.category_id, c.location_id,
         (c.status <> 'resolved' AND c.due_at < NOW()) AS is_overdue,
         cat.name AS category, l.building, l.area,
         r.full_name AS resident_name, s.full_name AS assigned_name
  FROM complaints c
  JOIN categories cat ON cat.id = c.category_id
  JOIN locations  l   ON l.id   = c.location_id
  JOIN users      r   ON r.id   = c.resident_id
  LEFT JOIN users s   ON s.id   = c.assigned_to`;

// Who may see a complaint?
const canSee = (u, c) =>
  u.role === 'admin' ||
  (u.role === 'resident' && c.resident_id === u.id) ||
  (u.role === 'staff' && c.assigned_to === u.id);

async function findVisible(user, id) {
  const { rows } = await query(`${SELECT} WHERE c.id = $1`, [id]);
  return rows[0] && canSee(user, rows[0]) ? rows[0] : null; // hidden = 404
}

// ---- CREATE (residents only) ----------------------------------------
router.post('/', authorize('resident'), async (req, res, next) => {
  try {
    const { title, description, location_id, category_id, priority = 'medium' } = req.body;
    const cleanTitle = title?.trim() || '';
    const cleanDescription = description?.trim() || '';
    if (!cleanTitle || !cleanDescription || !location_id || !category_id) {
      return res.status(400).json({ message: 'title, description, location_id and category_id are required' });
    }
    if (cleanTitle.length > MAX_TITLE_LENGTH) {
      return res.status(400).json({ message: `Title must be ${MAX_TITLE_LENGTH} characters or fewer` });
    }
    if (!PRIORITIES.includes(priority)) {
      return res.status(400).json({ message: 'Invalid priority' });
    }

    const [catCheck, locCheck] = await Promise.all([
      query('SELECT id FROM categories WHERE id = $1 AND is_active = TRUE', [category_id]),
      query('SELECT id FROM locations WHERE id = $1 AND is_active = TRUE', [location_id]),
    ]);
    if (!catCheck.rows[0] || !locCheck.rows[0]) {
      return res.status(400).json({ message: 'Category or location is no longer available' });
    }

    const id = await withTransaction(async (db) => {
      const { rows } = await db.query(
        `INSERT INTO complaints
           (title, description, resident_id, location_id, category_id, priority, due_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
        [cleanTitle, cleanDescription, req.user.id, location_id, category_id,
         priority, dueDateFor(priority)]
      );
      await db.query(
        `INSERT INTO status_history (complaint_id, changed_by, old_status, new_status, note)
         VALUES ($1, $2, NULL, 'pending', 'Complaint submitted')`,
        [rows[0].id, req.user.id]
      );
      return rows[0].id;
    });

    res.status(201).json({ complaint: await findVisible(req.user, id) });
  } catch (err) {
    if (err.code === '23503') return res.status(400).json({ message: 'Invalid location or category' });
    next(err);
  }
});

// ---- LIST (scoped by role, with filters) ----------------------------
router.get('/', async (req, res, next) => {
  try {
    const where = [];
    const values = [];
    const add = (sql, v) => { values.push(v); where.push(sql.replace('?', `$${values.length}`)); };

    if (req.user.role === 'resident') add('c.resident_id = ?', req.user.id);
    if (req.user.role === 'staff') add('c.assigned_to = ?', req.user.id);

    const { status, priority, category_id, overdue } = req.query;
    if (STATUSES.includes(status)) add('c.status = ?', status);
    if (PRIORITIES.includes(priority)) add('c.priority = ?', priority);
    if (/^\d+$/.test(category_id || '')) add('c.category_id = ?', category_id);
    if (overdue === 'true') where.push(`c.status <> 'resolved' AND c.due_at < NOW()`);

    const sql = `${SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
                 ORDER BY c.created_at DESC`;
    const { rows } = await query(sql, values);
    res.json({ complaints: rows });
  } catch (err) {
    next(err);
  }
});

// ---- DETAIL: complaint + comments + history -------------------------
router.get('/:id', async (req, res, next) => {
  try {
    const complaint = await findVisible(req.user, req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    const [comments, history] = await Promise.all([
      query(
        `SELECT cm.id, cm.body, cm.kind, cm.created_at, u.full_name, u.role
         FROM comments cm JOIN users u ON u.id = cm.user_id
         WHERE cm.complaint_id = $1 ORDER BY cm.created_at`, [req.params.id]),
      query(
        `SELECT h.old_status, h.new_status, h.note, h.changed_at, u.full_name AS changed_by
         FROM status_history h JOIN users u ON u.id = h.changed_by
         WHERE h.complaint_id = $1 ORDER BY h.changed_at`, [req.params.id]),
    ]);
    res.json({ complaint, comments: comments.rows, history: history.rows });
  } catch (err) {
    next(err);
  }
});

// ---- ASSIGN to staff (admin only) -----------------------------------
router.patch('/:id/assign', authorize('admin'), async (req, res, next) => {
  try {
    const { staff_id } = req.body;
    if (!Number.isInteger(staff_id)) return res.status(400).json({ message: 'staff_id is required' });

    const { rows: staffRows } = await query(
      `SELECT id, full_name FROM users WHERE id = $1 AND role = 'staff' AND is_active`, [staff_id]);
    if (!staffRows[0]) return res.status(400).json({ message: 'Not a valid staff member' });

    const result = await withTransaction(async (db) => {
      // FOR UPDATE locks the row so two admins can't change it at the same time
      const { rows } = await db.query('SELECT status FROM complaints WHERE id = $1 FOR UPDATE', [req.params.id]);
      if (!rows[0]) return { code: 404, message: 'Complaint not found' };
      const oldStatus = rows[0].status;
      if (oldStatus === 'resolved') return { code: 409, message: 'Resolved complaints cannot be reassigned' };

      const newStatus = oldStatus === 'pending' ? 'assigned' : oldStatus;
      await db.query('UPDATE complaints SET assigned_to = $1, status = $2 WHERE id = $3',
        [staff_id, newStatus, req.params.id]);
      await db.query(
        `INSERT INTO status_history (complaint_id, changed_by, old_status, new_status, note)
         VALUES ($1,$2,$3,$4,$5)`,
        [req.params.id, req.user.id, oldStatus, newStatus, `Assigned to ${staffRows[0].full_name}`]);
      return { code: 200 };
    });

    if (result.code !== 200) return res.status(result.code).json({ message: result.message });
    res.json({ complaint: await findVisible(req.user, req.params.id) });
  } catch (err) {
    next(err);
  }
});

// ---- UPDATE STATUS (assigned staff or admin) ------------------------
router.patch('/:id/status', authorize('staff', 'admin'), async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const cleanNote = note?.trim() || '';
    if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status' });
    if (status === 'resolved' && cleanNote.length < MIN_RESOLUTION_NOTE_LENGTH) {
      return res.status(400).json({
        message: `Resolution note must be at least ${MIN_RESOLUTION_NOTE_LENGTH} characters`,
      });
    }

    const result = await withTransaction(async (db) => {
      const { rows } = await db.query(
        'SELECT status, assigned_to FROM complaints WHERE id = $1 FOR UPDATE', [req.params.id]);
      const c = rows[0];
      if (!c) return { code: 404, message: 'Complaint not found' };
      if (req.user.role === 'staff' && c.assigned_to !== req.user.id) {
        return { code: 403, message: 'This complaint is not assigned to you' };
      }
      if (!TRANSITIONS[c.status]?.includes(status)) {
        return { code: 409, message: `Cannot move from ${c.status} to ${status}` };
      }

      await db.query('UPDATE complaints SET status = $1, resolved_at = $2 WHERE id = $3',
        [status, status === 'resolved' ? new Date() : null, req.params.id]);
      await db.query(
        `INSERT INTO status_history (complaint_id, changed_by, old_status, new_status, note)
         VALUES ($1,$2,$3,$4,$5)`,
        [req.params.id, req.user.id, c.status, status, note?.trim() || null]);
      if (status === 'resolved') {
        await db.query(
          `INSERT INTO comments (complaint_id, user_id, body, kind)
           VALUES ($1,$2,$3,'resolution_note')`,
          [req.params.id, req.user.id, note.trim()]);
      }
      return { code: 200 };
    });

    if (result.code !== 200) return res.status(result.code).json({ message: result.message });
    res.json({ complaint: await findVisible(req.user, req.params.id) });
  } catch (err) {
    next(err);
  }
});

// ---- COMMENT (anyone who can see the complaint) ---------------------
router.post('/:id/comments', async (req, res, next) => {
  try {
    const complaint = await findVisible(req.user, req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    if (!req.body.body?.trim()) return res.status(400).json({ message: 'Comment cannot be empty' });

    const { rows } = await query(
      `INSERT INTO comments (complaint_id, user_id, body)
       VALUES ($1,$2,$3) RETURNING id, body, kind, created_at`,
      [req.params.id, req.user.id, req.body.body.trim()]);
    res.status(201).json({ comment: rows[0] });
  } catch (err) {
    next(err);
  }
});

export default router;