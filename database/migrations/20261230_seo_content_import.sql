ALTER TABLE seo_landing_pages
  ADD COLUMN IF NOT EXISTS content_import_draft jsonb,
  ADD COLUMN IF NOT EXISTS content_import_live jsonb,
  ADD COLUMN IF NOT EXISTS content_import_previous jsonb,
  ADD COLUMN IF NOT EXISTS content_import_revision integer NOT NULL DEFAULT 0;
