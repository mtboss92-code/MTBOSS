import { readFile } from 'node:fs/promises';
import pool from '../src/lib/db.js';

async function run() {
  const sql = await readFile(new URL('./migrations/20261211_product_variant_options.sql', import.meta.url), 'utf8');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
  const result = await pool.query(`
    SELECT
      (SELECT COUNT(*)::int FROM supplier_materials) AS products,
      (SELECT COUNT(*)::int FROM product_variants) AS variants,
      (SELECT COUNT(DISTINCT product_id)::int FROM product_variants) AS grouped_products
  `);
  console.log('Product variant schema ready:', result.rows[0]);
}

run()
  .catch((error) => {
    console.error('Product variant migration failed:', error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
