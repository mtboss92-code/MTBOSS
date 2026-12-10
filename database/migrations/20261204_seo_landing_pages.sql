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
  enabled_default_sections_json JSONB NOT NULL DEFAULT '{"quickHomeServices":true,"constructionServices":true,"freePlanningTool":true,"finalCTA":true,"footer":true}'::jsonb,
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

-- Repair partial/older production schemas. These additions are idempotent.
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS external_id VARCHAR(160);
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS slug VARCHAR(255);
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS title TEXT;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS short_description TEXT;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS status VARCHAR(32) DEFAULT 'DRAFT';
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS featured_image_url TEXT;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS featured_image_alt TEXT;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS meta_title TEXT;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS meta_description TEXT;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS focus_keyword TEXT;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS secondary_keywords TEXT;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS canonical_url TEXT;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS og_title TEXT;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS og_description TEXT;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS og_image_url TEXT;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS twitter_title TEXT;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS twitter_description TEXT;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS twitter_image_url TEXT;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS robots_index BOOLEAN DEFAULT TRUE;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS robots_follow BOOLEAN DEFAULT TRUE;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS sitemap_include BOOLEAN DEFAULT TRUE;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS sitemap_priority NUMERIC(3,2) DEFAULT 0.70;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS change_frequency VARCHAR(20) DEFAULT 'weekly';
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS hero_json JSONB DEFAULT '{}'::JSONB;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS content_sections_json JSONB DEFAULT '[]'::JSONB;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS faqs_json JSONB DEFAULT '[]'::JSONB;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS related_service_ids BIGINT[] DEFAULT ARRAY[]::BIGINT[];
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS related_links_json JSONB DEFAULT '[]'::JSONB;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS schema_json JSONB;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS enabled_default_sections_json JSONB NOT NULL DEFAULT '{"quickHomeServices":true,"constructionServices":true,"freePlanningTool":true,"finalCTA":true,"footer":true}'::JSONB;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS rejection_comment TEXT;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS created_by_staff BIGINT;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS updated_by_staff BIGINT;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS approved_by INTEGER;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS published_by INTEGER;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE seo_landing_pages ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

UPDATE seo_landing_pages
   SET status = COALESCE(NULLIF(status, ''), 'DRAFT'),
       hero_json = COALESCE(hero_json, '{}'::JSONB),
       content_sections_json = COALESCE(content_sections_json, '[]'::JSONB),
       faqs_json = COALESCE(faqs_json, '[]'::JSONB),
       related_service_ids = COALESCE(related_service_ids, ARRAY[]::BIGINT[]),
       related_links_json = COALESCE(related_links_json, '[]'::JSONB),
       enabled_default_sections_json = jsonb_build_object(
         'quickHomeServices', COALESCE((enabled_default_sections_json->>'quickHomeServices')::boolean, TRUE),
         'constructionServices', COALESCE((enabled_default_sections_json->>'constructionServices')::boolean, TRUE),
         'freePlanningTool', COALESCE((enabled_default_sections_json->>'freePlanningTool')::boolean, TRUE),
         'finalCTA', COALESCE((enabled_default_sections_json->>'finalCTA')::boolean, TRUE),
         'footer', COALESCE((enabled_default_sections_json->>'footer')::boolean, TRUE)
       ),
       created_at = COALESCE(created_at, NOW()),
       updated_at = COALESCE(updated_at, NOW());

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
