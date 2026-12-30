import pool from './db.js';
import { createInitializationGuard } from './api-utils.js';

// Existing installations may run next dev without the production migrations.
export const ensureSeoEditorialSchema = createInitializationGuard(async () => {
  await pool.query(`
    ALTER TABLE seo_landing_pages
      ADD COLUMN IF NOT EXISTS content_import_draft jsonb,
      ADD COLUMN IF NOT EXISTS content_import_live jsonb,
      ADD COLUMN IF NOT EXISTS content_import_previous jsonb,
      ADD COLUMN IF NOT EXISTS content_import_revision integer NOT NULL DEFAULT 0
  `);
}, 24 * 60 * 60 * 1000, 'seo-editorial-schema-v1');
