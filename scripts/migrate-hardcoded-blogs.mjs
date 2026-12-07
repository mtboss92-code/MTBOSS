import { applyBlogSchema, migrateLegacyBlogs } from '../src/lib/blog-migrate.js';
import pool from '../src/lib/db.js';

async function run() {
  await applyBlogSchema(pool);
  const report = await migrateLegacyBlogs(pool);
  console.log('Hardcoded blog migration report');
  console.log(JSON.stringify(report, null, 2));
  console.log('Existing source articles were left in src/lib/blog-defaults.mjs.');
  await pool.end();
}

run().catch(async (error) => {
  console.error('Hardcoded blog migration failed:', error.message);
  try { await pool.end(); } catch { /* ignore */ }
  process.exitCode = 1;
});
