import { readFileSync } from 'node:fs';
import path from 'node:path';
import pool from '../src/lib/db.js';

async function run() {
  const sql = readFileSync(
    path.resolve(process.cwd(), 'database/migrations/20261203_seo_staff_portal.sql'),
    'utf8',
  );
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('COMMIT');
    console.log('SEO Staff migration applied.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

run().catch((error) => {
  console.error('SEO Staff migration failed:', error.message);
  process.exitCode = 1;
});
