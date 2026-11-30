import { readFileSync } from 'fs';
import path from 'path';
import pool from '../src/lib/db.js';

async function run() {
  const sql = readFileSync(
    path.resolve(process.cwd(), 'database/migrations/20261130_add_featured_products.sql'),
    'utf8',
  );
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('COMMIT');
    console.log('Featured Products migration applied.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

run().catch((error) => {
  console.error('Featured Products migration failed:', error.message);
  process.exitCode = 1;
});
