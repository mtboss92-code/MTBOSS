import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import pool, { connectWithRetry, isTransientConnectionError } from '../src/lib/db.js';
import { backfillHardcodedSeoPages, discoverHardcodedSeoPages } from './backfill-hardcoded-seo-pages.mjs';

const MIGRATIONS = [
  ['20270101_shop_checkout_drafts', './migrations/20270101_shop_checkout_drafts.sql'],
  ['20261229_order_billing_gstin', './migrations/20261229_order_billing_gstin.sql'],
  ['20261228_material_shipments', './migrations/20261228_material_shipments.sql'],
  ['20261221_agent_follow_ups', './migrations/20261221_agent_follow_ups.sql'],
  ['20261203_seo_staff_portal', './migrations/20261203_seo_staff_portal.sql'],
  ['20261204_blog_seo_content_import', './migrations/20261204_blog_seo_content_import.sql'],
  ['20261204_seo_landing_pages', './migrations/20261204_seo_landing_pages.sql'],
  ['20261209_private_registration_coupons', './migrations/20261209_private_registration_coupons.sql'],
  ['20261211_product_variant_options', './migrations/20261211_product_variant_options.sql'],
  ['20261214_mobile_role_scoped_identity', './migrations/20261214_mobile_role_scoped_identity.sql'],
  ['20261215_seo_contact_details', './migrations/20261215_seo_contact_details.sql'],
  ['20261230_seo_content_import', './migrations/20261230_seo_content_import.sql'],
];

const REQUIRED_TABLES = [
  'shop_checkout_drafts',
  'seo_staff',
  'seo_login_attempts',
  'seo_password_reset_tokens',
  'seo_records',
  'seo_changes',
  'seo_redirects',
  'seo_audit_logs',
  'blogs',
  'blog_sections',
  'blog_content_blocks',
  'blog_versions',
  'content_imports',
  'content_import_rows',
  'seo_keywords',
  'seo_landing_pages',
  'seo_landing_page_versions',
];

const REQUIRED_COLUMNS = [
  ['seo_staff', 'auth_version'],
  ['seo_staff', 'permissions'],
  ['seo_staff', 'deleted_at'],
  ['blogs', 'sections_json'],
  ['blogs', 'hero_json'],
  ['blogs', 'faqs_json'],
  ['blogs', 'related_content_json'],
  ['blogs', 'schema_json'],
  ['seo_landing_pages', 'hero_json'],
  ['seo_landing_pages', 'content_sections_json'],
  ['seo_landing_pages', 'faqs_json'],
  ['seo_landing_pages', 'schema_json'],
  ['seo_landing_pages', 'enabled_default_sections_json'],
  ['product_variants', 'is_default'],
  ['product_variants', 'combination_key'],
  ['material_enquiries', 'variant_snapshot'],
];

function checksum(sql) {
  return createHash('sha256').update(sql).digest('hex');
}

async function readMigration(relativePath) {
  return readFile(fileURLToPath(new URL(relativePath, import.meta.url)), 'utf8');
}

async function applyMigration(client, name, relativePath) {
  const sql = await readMigration(relativePath);
  const hash = checksum(sql);
  const previous = await client.query(
    'SELECT checksum FROM app_schema_migrations WHERE name = $1',
    [name],
  );
  const unchanged = previous.rows[0]?.checksum === hash;

  // SQL files are intentionally idempotent. Re-run when their checksum changes
  // so an additive repair reaches databases that received an older version.
  if (unchanged) {
    console.log(`[migration] ${name}: already applied`);
    return;
  }

  await client.query('BEGIN');
  try {
    await client.query("SET LOCAL lock_timeout = '15s'");
    await client.query("SET LOCAL statement_timeout = '120s'");
    await client.query(sql);
    await client.query(
      `INSERT INTO app_schema_migrations (name, checksum, applied_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (name) DO UPDATE
         SET checksum = EXCLUDED.checksum, applied_at = EXCLUDED.applied_at`,
      [name, hash],
    );
    await client.query('COMMIT');
    console.log(`[migration] ${name}: applied`);
  } catch (error) {
    await client.query('ROLLBACK');
    error.message = `${name}: ${error.message}`;
    throw error;
  }
}

async function verifySchema(client) {
  const tables = await client.query(
    `SELECT table_name
       FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = ANY($1::text[])`,
    [REQUIRED_TABLES],
  );
  const foundTables = new Set(tables.rows.map((row) => row.table_name));
  const missingTables = REQUIRED_TABLES.filter((table) => !foundTables.has(table));

  const columns = await client.query(
    `SELECT table_name, column_name
       FROM information_schema.columns
      WHERE table_schema = 'public'
        AND (table_name, column_name) IN (
          SELECT item->>0, item->>1 FROM jsonb_array_elements($1::jsonb) AS item
        )`,
    [JSON.stringify(REQUIRED_COLUMNS)],
  );
  const foundColumns = new Set(columns.rows.map((row) => `${row.table_name}.${row.column_name}`));
  const missingColumns = REQUIRED_COLUMNS
    .map(([table, column]) => `${table}.${column}`)
    .filter((item) => !foundColumns.has(item));

  if (missingTables.length || missingColumns.length) {
    throw new Error(`Schema verification failed. Missing: ${[...missingTables, ...missingColumns].join(', ')}`);
  }
  console.log(`[migration] verified ${REQUIRED_TABLES.length} tables and ${REQUIRED_COLUMNS.length} critical columns`);
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runAttempt(discoveredPages) {
  let client;
  let locked = false;
  let failure;
  try {
    // Production providers can take a few seconds to wake an idle database.
    // A transient timeout must not leave an older deployment live without the
    // schema and hardcoded-page backfill required by the new application.
    client = await connectWithRetry({ maxAttempts: 3 });
    client.on('error', (error) => {
      // Checked-out pg clients emit an `error` event when the connection drops.
      // Keeping a listener prevents Node from terminating before the retry loop.
      console.warn('[migration] database client connection error:', error?.message || error);
    });
    await client.query("SELECT pg_advisory_lock(hashtext('mtboss-production-schema-v1'))");
    locked = true;
    await client.query(`
      CREATE TABLE IF NOT EXISTS app_schema_migrations (
        name TEXT PRIMARY KEY,
        checksum CHAR(64) NOT NULL,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    for (const [name, file] of MIGRATIONS) await applyMigration(client, name, file);
    await client.query('BEGIN');
    try {
      await client.query("SET LOCAL statement_timeout = '120s'");
      const backfill = await backfillHardcodedSeoPages(client, { discoveredPages });
      await client.query('COMMIT');
      console.log(`[migration] hardcoded SEO pages: discovered=${backfill.discovered} inserted=${backfill.inserted} updated=${backfill.updated} protected=${backfill.protected}`);
    } catch (error) {
      try { await client.query('ROLLBACK'); } catch { /* connection may already be gone */ }
      throw error;
    }
    await verifySchema(client);
    console.log('[migration] production SEO schema is ready');
  } catch (error) {
    failure = error;
    throw error;
  } finally {
    if (locked) {
      try { await client.query("SELECT pg_advisory_unlock(hashtext('mtboss-production-schema-v1'))"); } catch { /* connection is closing */ }
    }
    try { client?.release(failure || undefined); } catch { /* disconnected client */ }
  }
}

async function run() {
  // Scan hardcoded routes on disk BEFORE checking out a database connection so
  // the Postgres client never sits idle during filesystem discovery.
  const discoveredPages = await discoverHardcodedSeoPages();
  const maxAttempts = 5;
  let lastError;
  try {
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        await runAttempt(discoveredPages);
        return;
      } catch (error) {
        lastError = error;
        if (!isTransientConnectionError(error) || attempt === maxAttempts) throw error;
        console.warn(`[migration] transient database failure; retrying full migration (${attempt}/${maxAttempts})`);
        await wait(Math.min(5000, attempt * 1000));
      }
    }
    throw lastError;
  } finally {
    await pool.end();
  }
}

run().catch((error) => {
  console.error('[migration] production migration failed:', error?.message || error);
  process.exitCode = 1;
});
