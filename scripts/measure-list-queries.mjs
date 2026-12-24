import fs from 'node:fs';
import { performance } from 'node:perf_hooks';
import pool from '../src/lib/db.js';
import { listManagedBlogs } from '../src/lib/blog-list.js';

// Read-only, bounded measurements. No schema initialization or migration is invoked.
const client = await pool.connect();
try {
  await client.query('BEGIN READ ONLY');
  await client.query("SET LOCAL statement_timeout = '15s'");
  const indexes = await client.query("SELECT tablename, indexname, indexdef FROM pg_indexes WHERE schemaname = 'public' AND tablename = ANY($1::text[]) ORDER BY tablename, indexname", [['blogs', 'supplier_materials', 'pm_parties', 'pm_commissions', 'seo_landing_pages']]);
  const measurements = [];
  for (let iteration = 0; iteration < 3; iteration++) {
    let started = performance.now();
    const before = await client.query(`SELECT id, slug, title, excerpt, cover_image, category, tags, author_name, read_time,
      meta_title, meta_description, meta_keywords, is_published, status, views_count, created_at, updated_at
      FROM blogs ORDER BY created_at DESC LIMIT 200`);
    const baselineMs = performance.now() - started;
    started = performance.now();
    const after = await listManagedBlogs(client, new URLSearchParams('page=1&limit=20'), { admin: true });
    measurements.push({ iteration: iteration + 1, baselineMs, revisedMs: performance.now() - started,
      baselineRows: before.rows.length, revisedRows: after.data.length,
      baselineDataBytes: Buffer.byteLength(JSON.stringify(before.rows)), revisedResponseBytes: Buffer.byteLength(JSON.stringify(after)) });
  }
  const plan = await client.query('EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) SELECT id, title FROM blogs ORDER BY created_at DESC NULLS LAST, id ASC LIMIT 20');
  fs.writeFileSync('docs/list-query-measurements.json', JSON.stringify({ measuredAt: new Date().toISOString(), note: 'Database calls only, not HTTP or browser timings. Sequential warm samples on existing data; payload shapes differ and are labeled. No performance claim inferred from row limits.', measurements, indexes: indexes.rows, plan: plan.rows }, null, 2));
  console.log(JSON.stringify({ measurements, indexCount: indexes.rows.length }));
} finally {
  await client.query('ROLLBACK');
  client.release();
  await pool.end();
}
