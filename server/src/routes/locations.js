import { Router } from 'express';
import { query } from '../config/db.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.use(authenticate, authorize('admin'));

router.param('id', (_req, res, next, id) =>
  /^\d+$/.test(id) ? next() : res.status(400).json({ message: 'Invalid location id' })
);

router.get('/', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT
         l.id,
         l.building,
         l.area,
         l.is_active,
         COUNT(c.id)::int AS complaint_count
       FROM locations l
       LEFT JOIN complaints c ON c.location_id = l.id
       GROUP BY l.id
       ORDER BY l.is_active DESC, l.building ASC, l.area ASC`
    );
    res.json({ locations: rows });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const building = req.body.building?.trim();
    const area = req.body.area?.trim();
    if (!building || !area) {
      return res.status(400).json({ message: 'Building and area are required' });
    }

    const dup = await query(
      'SELECT id FROM locations WHERE lower(building) = lower($1) AND lower(area) = lower($2)',
      [building, area]
    );
    if (dup.rows[0]) {
      return res.status(409).json({ message: 'Location already exists' });
    }

    const { rows } = await query(
      `INSERT INTO locations (building, area)
       VALUES ($1, $2)
       RETURNING id, building, area, is_active`,
      [building, area]
    );
    res.status(201).json({ location: { ...rows[0], complaint_count: 0 } });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ message: 'Location already exists' });
    }
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const building = req.body.building?.trim();
    const area = req.body.area?.trim();
    if (!building || !area) {
      return res.status(400).json({ message: 'Building and area are required' });
    }

    const dup = await query(
      `SELECT id FROM locations
       WHERE lower(building) = lower($1) AND lower(area) = lower($2) AND id <> $3`,
      [building, area, req.params.id]
    );
    if (dup.rows[0]) {
      return res.status(409).json({ message: 'Location already exists' });
    }

    const { rows } = await query(
      `UPDATE locations
       SET building = $1, area = $2
       WHERE id = $3
       RETURNING id, building, area, is_active`,
      [building, area, req.params.id]
    );
    if (!rows[0]) {
      return res.status(404).json({ message: 'Location not found' });
    }
    res.json({ location: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ message: 'Location already exists' });
    }
    next(err);
  }
});

router.patch('/:id/deactivate', async (req, res, next) => {
  try {
    const { rows } = await query(
      `UPDATE locations
       SET is_active = FALSE
       WHERE id = $1
       RETURNING id, building, area, is_active`,
      [req.params.id]
    );
    if (!rows[0]) {
      return res.status(404).json({ message: 'Location not found' });
    }
    res.json({ location: rows[0] });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/reactivate', async (req, res, next) => {
  try {
    const { rows } = await query(
      `UPDATE locations
       SET is_active = TRUE
       WHERE id = $1
       RETURNING id, building, area, is_active`,
      [req.params.id]
    );
    if (!rows[0]) {
      return res.status(404).json({ message: 'Location not found' });
    }
    res.json({ location: rows[0] });
  } catch (err) {
    next(err);
  }
});

export default router;
