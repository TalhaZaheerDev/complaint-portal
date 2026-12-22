import { Router } from 'express';
import { query } from '../config/db.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const [categories, locations, staff] = await Promise.all([
      query('SELECT id, name FROM categories WHERE is_active = TRUE ORDER BY name'),
      query('SELECT id, building, area FROM locations WHERE is_active = TRUE ORDER BY building, area'),
      req.user.role === 'admin'
        ? query(`SELECT id, full_name FROM users WHERE role = 'staff' AND is_active ORDER BY full_name`)
        : Promise.resolve({ rows: [] }),
    ]);
    res.json({ categories: categories.rows, locations: locations.rows, staff: staff.rows });
  } catch (err) {
    next(err);
  }
});

export default router;