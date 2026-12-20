import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';

const SLA_HOURS = { urgent: 24, high: 48, medium: 120, low: 240 };
const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000);
const dueFrom = (created, p) => new Date(created.getTime() + SLA_HOURS[p] * 3600 * 1000);

const client = await pool.connect();
try {
  await client.query('BEGIN');
  const hash = await bcrypt.hash('Password123!', 10);

  const users = [
    ['Admin User', 'admin@portal.test', 'admin'],
    ['Ali Raza', 'staff1@portal.test', 'staff'],
    ['Sana Malik', 'staff2@portal.test', 'staff'],
    ['Ayesha Khan', 'resident1@portal.test', 'resident'],
    ['Bilal Ahmed', 'resident2@portal.test', 'resident'],
  ];
  const ids = {};
  for (const [name, email, role] of users) {
    const r = await client.query(
      'INSERT INTO users (full_name, email, password_hash, role) VALUES ($1,$2,$3,$4) RETURNING id',
      [name, email, hash, role]
    );
    ids[email] = r.rows[0].id;
  }

  for (const n of ['Plumbing', 'Electrical', 'Elevator', 'Cleaning', 'Security', 'Other'])
    await client.query('INSERT INTO categories (name) VALUES ($1)', [n]);

  for (const [b, a] of [['Block A','Lobby'],['Block A','Flat 204'],['Block B','Parking'],['Block B','Flat 101'],['Block C','Rooftop']])
    await client.query('INSERT INTO locations (building, area) VALUES ($1,$2)', [b, a]);

  // title, resident, staff, location, category, priority, status, age in hours
  const sample = [
    ['Water leakage in kitchen', 'resident1@portal.test', 'staff1@portal.test', 2, 1, 'high', 'in_progress', 30],
    ['Lobby light flickering', 'resident1@portal.test', 'staff2@portal.test', 1, 2, 'low', 'assigned', 20],
    ['Elevator stuck on floor 3', 'resident2@portal.test', 'staff1@portal.test', 4, 3, 'urgent', 'in_progress', 60],
    ['Garbage not collected', 'resident2@portal.test', null, 3, 4, 'medium', 'pending', 5],
    ['Broken parking gate', 'resident1@portal.test', 'staff2@portal.test', 3, 5, 'medium', 'resolved', 100],
    ['Rooftop door lock jammed', 'resident2@portal.test', null, 5, 5, 'high', 'pending', 70],
  ];

  for (const [title, res, staff, loc, cat, pr, st, age] of sample) {
    const created = hoursAgo(age);
    const resolvedAt = st === 'resolved' ? hoursAgo(age - 20) : null;
    const c = await client.query(
      `INSERT INTO complaints (title, description, resident_id, assigned_to, location_id,
         category_id, priority, status, due_at, created_at, resolved_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`,
      [title, `Details: ${title}. Please look into this soon.`, ids[res],
       staff ? ids[staff] : null, loc, cat, pr, st, dueFrom(created, pr), created, resolvedAt]
    );
    await client.query(
      `INSERT INTO status_history (complaint_id, changed_by, old_status, new_status, note, changed_at)
       VALUES ($1,$2,NULL,'pending','Complaint submitted',$3)`,
      [c.rows[0].id, ids[res], created]
    );
  }

  await client.query('COMMIT');
  console.log('Seeded. Login: admin@portal.test / Password123!');
} catch (err) {
  await client.query('ROLLBACK');
  console.error('Seed failed:', err.message);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}