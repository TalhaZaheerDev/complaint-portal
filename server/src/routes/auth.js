import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import { query } from '../config/db.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Please try again in 15 minutes.' },
});

const sign = (user) =>
  jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

router.post('/register', authLimiter, async (req, res, next) => {
  try {
    const { full_name, email, password, phone } = req.body;
    if (!full_name || !email || !password || password.length < 8) {
      return res.status(400).json({ message: 'Name, email and a password of 8+ characters are required' });
    }
    const hash = await bcrypt.hash(password, 10);
    // role is NOT read from the request: everyone registers as a resident
    const { rows } = await query(
      `INSERT INTO users (full_name, email, password_hash, phone)
       VALUES ($1, lower($2), $3, $4)
       RETURNING id, full_name, email, role`,
      [full_name, email, hash, phone || null]
    );
    res.status(201).json({ user: rows[0], token: sign(rows[0]) });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ message: 'Email already registered' });
    next(err);
  }
});

router.post('/login', authLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { rows } = await query('SELECT * FROM users WHERE email = lower($1)', [email || '']);
    const user = rows[0];
    const ok = user && user.is_active && (await bcrypt.compare(password || '', user.password_hash));
    if (!ok) return res.status(401).json({ message: 'Invalid email or password' });
    res.json({
      user: { id: user.id, full_name: user.full_name, email: user.email, role: user.role },
      token: sign(user),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', authenticate, async (req, res, next) => {
  try {
    const { rows } = await query(
      'SELECT id, full_name, email, role, phone FROM users WHERE id = $1', [req.user.id]);
    res.json({ user: rows[0] });
  } catch (err) {
    next(err);
  }
});

export default router;