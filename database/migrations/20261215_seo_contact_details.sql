-- Dedicated dynamic Contact Details block for SEO landing pages.
ALTER TABLE seo_landing_pages
  ADD COLUMN IF NOT EXISTS contact_details_json JSONB NOT NULL DEFAULT '{}'::JSONB;
