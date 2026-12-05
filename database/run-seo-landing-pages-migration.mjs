import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import pool from '../src/lib/db.js';

const file = fileURLToPath(new URL('./migrations/20261204_seo_landing_pages.sql', import.meta.url));

async function run() {
  const sql = await readFile(file, 'utf8');
  await pool.query(sql);
  console.log('SEO landing pages migration applied.');
  await pool.end();
}

run().catch(async (error) => {
  console.error('SEO landing pages migration failed:', error.message);
  try { await pool.end(); } catch { /* ignore */ }
  process.exitCode = 1;
});
