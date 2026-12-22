import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query, withTransaction } from '../config/db.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.use(authenticate, authorize('admin'));

// Reject non-numeric ids early so Postgres does not throw a 500 cast error
router.param('id', (_req, res, next, id) =>
  /^\d+$/.test(id) ? next() : res.status(400).json({ message: 'Invalid user id' })
);

// ---- LIST USERS (defaults to staff with workload counts) ------------
router.get('/', async (req, res, next) => {
  try {
    const roleFilter = req.query.role || 'staff';
    const allowedRoles = ['resident', 'staff', 'admin'];
    const targetRole = allowedRoles.includes(roleFilter) ? roleFilter : 'staff';

    const { rows } = await query(
      `SELECT
         u.id,
         u.full_name,
         u.email,
         u.phone,
         u.role,
         u.is_active,
         u.created_at,
         COUNT(c.id) FILTER (WHERE c.status <> 'resolved')::int AS open_assignments,
         COUNT(c.id) FILTER (WHERE c.status = 'resolved')::int AS resolved_count
       FROM users u
       LEFT JOIN complaints c ON c.assigned_to = u.id
       WHERE u.role = $1
       GROUP BY u.id
       ORDER BY u.is_active DESC, u.full_name ASC`,
      [targetRole]
    );

    res.json({ users: rows });
  } catch (err) {
    next(err);
  }
});

// ---- CREATE STAFF MEMBER (admin only) -------------------------------
router.post('/staff', async (req, res, next) => {
  try {
    const { full_name, email, password, phone } = req.body;
    if (!full_name?.trim() || !email?.trim() || !password || password.length < 8) {
      return res.status(400).json({
        message: 'Full name, email, and a password of 8+ characters are required',
      });
    }

    const hash = await bcrypt.hash(password, 10);
    const { rows } = await query(
      `INSERT INTO users (full_name, email, password_hash, phone, role)
       VALUES ($1, lower($2), $3, $4, 'staff')
       RETURNING id, full_name, email, phone, role, is_active, created_at`,
      [full_name.trim(), email.trim(), hash, phone?.trim() || null]
    );

    res.status(201).json({
      user: { ...rows[0], open_assignments: 0, resolved_count: 0 },
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ message: 'Email already registered' });
    }
    next(err);
  }
});

// ---- DEACTIVATE STAFF (soft delete + unassign open complaints) ------
router.patch('/:id/deactivate', async (req, res, next) => {
  try {
    const targetId = Number(req.params.id);
    if (targetId === req.user.id) {
      return res.status(400).json({ message: 'You cannot deactivate your own account' });
    }

    const result = await withTransaction(async (db) => {
      const { rows: userRows } = await db.query(
        'SELECT id, full_name, role, is_active FROM users WHERE id = $1 FOR UPDATE',
        [targetId]
      );
      const target = userRows[0];
      if (!target) return { code: 404, message: 'User not found' };
      if (target.role !== 'staff') {
        return { code: 400, message: 'Only staff accounts can be deactivated here' };
      }

      await db.query('UPDATE users SET is_active = false WHERE id = $1', [targetId]);

      // Lock and unassign all unresolved complaints; resolved complaints retain history
      const { rows: openComplaints } = await db.query(
        `SELECT id, status FROM complaints
         WHERE assigned_to = $1 AND status <> 'resolved'
         FOR UPDATE`,
        [targetId]
      );

      for (const complaint of openComplaints) {
        await db.query(
          `UPDATE complaints
           SET assigned_to = NULL, status = 'pending'
           WHERE id = $1`,
          [complaint.id]
        );
        await db.query(
          `INSERT INTO status_history (complaint_id, changed_by, old_status, new_status, note)
           VALUES ($1, $2, $3, 'pending', 'Unassigned: staff member removed')`,
          [complaint.id, req.user.id, complaint.status]
        );
      }

      return { code: 200, unassigned_count: openComplaints.length };
    });

    if (result.code !== 200) {
      return res.status(result.code).json({ message: result.message });
    }

    res.json({
      message: 'Staff member removed',
      unassigned_count: result.unassigned_count,
    });
  } catch (err) {
    next(err);
  }
});

// ---- REACTIVATE STAFF -----------------------------------------------
router.patch('/:id/reactivate', async (req, res, next) => {
  try {
    const targetId = Number(req.params.id);
    const { rows } = await query(
      `UPDATE users
       SET is_active = true
       WHERE id = $1 AND role = 'staff'
       RETURNING id, full_name, email, phone, role, is_active, created_at`,
      [targetId]
    );

    if (!rows[0]) {
      return res.status(404).json({ message: 'Staff member not found' });
    }

    res.json({ user: rows[0] });
  } catch (err) {
    next(err);
  }
});

export default router;
