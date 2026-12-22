import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { pool } from '../config/db.js';

const here = dirname(fileURLToPath(import.meta.url));
const sql = readFileSync(
  join(here, 'migrations', '001_location_category_active.sql'),
  'utf8'
);

try {
  await pool.query(sql);
  console.log('Migration 001 applied.');
} catch (err) {
  console.error('Migration 001 failed:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
