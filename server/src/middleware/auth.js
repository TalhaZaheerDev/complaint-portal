import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';

// Verifies the JWT and confirms the user is still active in PostgreSQL
export async function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Not authenticated' });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET); // { id, role, iat, exp }
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }

  try {
    const { rows } = await query(
      'SELECT id, role, is_active FROM users WHERE id = $1',
      [payload.id]
    );
    const dbUser = rows[0];
    if (!dbUser || !dbUser.is_active) {
      return res.status(401).json({ message: 'Account is deactivated or unavailable' });
    }
    req.user = { id: dbUser.id, role: dbUser.role };
    next();
  } catch (err) {
    next(err);
  }
}

// Are you allowed? Usage: authorize('admin', 'staff')
export const authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user.role)
    ? next()
    : res.status(403).json({ message: 'Forbidden' });
