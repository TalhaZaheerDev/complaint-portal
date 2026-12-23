import { Router } from 'express';
import { query } from '../config/db.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.use(authenticate, authorize('admin'));

router.param('id', (_req, res, next, id) =>
  /^\d+$/.test(id) ? next() : res.status(400).json({ message: 'Invalid category id' })
);

router.get('/', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT
         cat.id,
         cat.name,
         cat.is_active,
         COUNT(c.id)::int AS complaint_count
       FROM categories cat
       LEFT JOIN complaints c ON c.category_id = cat.id
       GROUP BY cat.id
       ORDER BY cat.is_active DESC, cat.name ASC`
    );
    res.json({ categories: rows });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const name = req.body.name?.trim();
    if (!name) {
      return res.status(400).json({ message: 'Category name is required' });
    }

    const dup = await query(
      'SELECT id FROM categories WHERE lower(name) = lower($1)',
      [name]
    );
    if (dup.rows[0]) {
      return res.status(409).json({ message: 'Category already exists' });
    }

    const { rows } = await query(
      `INSERT INTO categories (name)
       VALUES ($1)
       RETURNING id, name, is_active`,
      [name]
    );
    res.status(201).json({ category: { ...rows[0], complaint_count: 0 } });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ message: 'Category already exists' });
    }
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const name = req.body.name?.trim();
    if (!name) {
      return res.status(400).json({ message: 'Category name is required' });
    }

    const dup = await query(
      'SELECT id FROM categories WHERE lower(name) = lower($1) AND id <> $2',
      [name, req.params.id]
    );
    if (dup.rows[0]) {
      return res.status(409).json({ message: 'Category already exists' });
    }

    const { rows } = await query(
      `UPDATE categories
       SET name = $1
       WHERE id = $2
       RETURNING id, name, is_active`,
      [name, req.params.id]
    );
    if (!rows[0]) {
      return res.status(404).json({ message: 'Category not found' });
    }
    res.json({ category: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ message: 'Category already exists' });
    }
    next(err);
  }
});

router.patch('/:id/deactivate', async (req, res, next) => {
  try {
    const { rows } = await query(
      `UPDATE categories
       SET is_active = FALSE
       WHERE id = $1
       RETURNING id, name, is_active`,
      [req.params.id]
    );
    if (!rows[0]) {
      return res.status(404).json({ message: 'Category not found' });
    }
    res.json({ category: rows[0] });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/reactivate', async (req, res, next) => {
  try {
    const { rows } = await query(
      `UPDATE categories
       SET is_active = TRUE
       WHERE id = $1
       RETURNING id, name, is_active`,
      [req.params.id]
    );
    if (!rows[0]) {
      return res.status(404).json({ message: 'Category not found' });
    }
    res.json({ category: rows[0] });
  } catch (err) {
    next(err);
  }
});

export default router;
