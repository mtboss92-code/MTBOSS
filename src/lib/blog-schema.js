import pool from './db.js';
import { createInitializationGuard } from './api-utils.js';
import { applyBlogSchema, migrateLegacyBlogs } from './blog-migrate.js';

export { applyBlogSchema, migrateLegacyBlogs };

async function ensureBlogSchemaTask() {
  await applyBlogSchema(pool);
  const count = await pool.query('SELECT COUNT(*)::int AS total FROM blogs');
  if ((count.rows[0]?.total || 0) === 0) await migrateLegacyBlogs(pool);
}

export const ensureBlogSchema = createInitializationGuard(ensureBlogSchemaTask, 24 * 60 * 60 * 1000, 'blog-schema-v1');
