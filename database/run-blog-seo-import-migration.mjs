import { applyBlogSchema, migrateLegacyBlogs } from '../src/lib/blog-migrate.js';
import pool from '../src/lib/db.js';

async function run() {
  await applyBlogSchema(pool);
  const report = await migrateLegacyBlogs(pool);
  console.log(JSON.stringify(report, null, 2));
  await pool.end();
}

run().catch(async (error) => {
  console.error('Blog and SEO import migration failed:', error.message);
  try { await pool.end(); } catch { /* ignore */ }
  process.exitCode = 1;
});
