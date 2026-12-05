-- SEO landing page CMS: pages, versions, and staff permission backfill.
CREATE TABLE IF NOT EXISTS seo_landing_pages (
  id BIGSERIAL PRIMARY KEY,
  external_id VARCHAR(160),
  slug VARCHAR(255) UNIQUE NOT NULL,
  title TEXT NOT NULL,
  short_description TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'DRAFT'
    CHECK (status IN ('DRAFT','PENDING_APPROVAL','APPROVED','PUBLISHED','UNPUBLISHED','REJECTED','ARCHIVED','ERROR')),
  featured_image_url TEXT,
  featured_image_alt TEXT,
  meta_title TEXT,
  meta_description TEXT,
  focus_keyword TEXT,
  secondary_keywords TEXT,
  canonical_url TEXT,
  og_title TEXT,
  og_description TEXT,
  og_image_url TEXT,
  twitter_title TEXT,
  twitter_description TEXT,
  twitter_image_url TEXT,
  robots_index BOOLEAN DEFAULT TRUE,
  robots_follow BOOLEAN DEFAULT TRUE,
  sitemap_include BOOLEAN DEFAULT TRUE,
  sitemap_priority NUMERIC(3,2) DEFAULT 0.70,
  change_frequency VARCHAR(20) DEFAULT 'weekly',
  hero_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  content_sections_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  faqs_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  related_service_ids BIGINT[] DEFAULT ARRAY[]::BIGINT[],
  related_links_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  schema_json JSONB,
  rejection_comment TEXT,
  created_by_staff BIGINT,
  updated_by_staff BIGINT,
  approved_by INTEGER,
  published_by INTEGER,
  approved_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_seo_landing_pages_slug ON seo_landing_pages (slug);
CREATE INDEX IF NOT EXISTS idx_seo_landing_pages_status ON seo_landing_pages (status);
CREATE INDEX IF NOT EXISTS idx_seo_landing_pages_updated_at ON seo_landing_pages (updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_seo_landing_pages_active ON seo_landing_pages (id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_seo_landing_pages_focus_keyword ON seo_landing_pages (focus_keyword);

CREATE TABLE IF NOT EXISTS seo_landing_page_versions (
  id BIGSERIAL PRIMARY KEY,
  page_id BIGINT NOT NULL REFERENCES seo_landing_pages(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  snapshot_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  status VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
  created_by_staff BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (page_id, version_number)
);
CREATE INDEX IF NOT EXISTS idx_seo_landing_page_versions_page ON seo_landing_page_versions (page_id, version_number DESC);

-- Backfill new page permissions (never seo.publish) for active staff who can view the dashboard.
UPDATE seo_staff
   SET permissions = (
         SELECT ARRAY(SELECT DISTINCT p FROM unnest(
           COALESCE(permissions, ARRAY[]::TEXT[]) ||
           ARRAY['seo.page.create','seo.page.import','seo.page.submit','seo.page.delete']::TEXT[]) AS p)
       ),
       updated_at = NOW()
 WHERE status = 'ACTIVE' AND deleted_at IS NULL AND 'seo.dashboard.view' = ANY(permissions);
