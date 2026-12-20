import { Router } from 'express';
import { query } from '../config/db.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const { role, id } = req.user;
    const cond = role === 'resident' ? 'c.resident_id = $1'
               : role === 'staff'    ? 'c.assigned_to = $1'
               : 'TRUE';
    const values = role === 'admin' ? [] : [id];

    const [stats, byCategory, byPriority] = await Promise.all([
      query(
        `SELECT
           COUNT(*) FILTER (WHERE c.status <> 'resolved')::int AS pending,
           COUNT(*) FILTER (WHERE c.status <> 'resolved' AND c.due_at < NOW())::int AS overdue,
           COUNT(*) FILTER (WHERE c.status = 'resolved')::int AS resolved,
           COUNT(*)::int AS total
         FROM complaints c WHERE ${cond}`, values),
      query(
        `SELECT cat.name, COUNT(*)::int AS count
         FROM complaints c JOIN categories cat ON cat.id = c.category_id
         WHERE ${cond} GROUP BY cat.name ORDER BY count DESC`, values),
      query(
        `SELECT c.priority, COUNT(*)::int AS count
         FROM complaints c WHERE ${cond} AND c.status <> 'resolved'
         GROUP BY c.priority`, values),
    ]);

    res.json({ stats: stats.rows[0], byCategory: byCategory.rows, byPriority: byPriority.rows });
  } catch (err) {
    next(err);
  }
});

export default router;