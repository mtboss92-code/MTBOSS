import { readFileSync } from 'fs';
import path from 'path';
import pool from '../src/lib/db.js';

async function run() {
  const sql = readFileSync(path.resolve('database/migrations/20261130_secure_password_reset_otps.sql'), 'utf8');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('COMMIT');
    console.log('Secure password-reset migration applied.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

run().catch((error) => {
  console.error('Secure password-reset migration failed:', error.message);
  process.exitCode = 1;
});
