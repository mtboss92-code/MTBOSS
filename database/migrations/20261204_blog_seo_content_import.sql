-- Blog content, structured sections, import batches, and SEO draft support.
-- Extends the existing blogs and seo_records tables. Published rows stay published.

CREATE TABLE IF NOT EXISTS blogs (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(255) NOT NULL UNIQUE,
  title VARCHAR(255) NOT NULL,
  excerpt TEXT,
  content TEXT,
  cover_image TEXT,
  category VARCHAR(100) DEFAULT 'Construction Guide',
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  author_name VARCHAR(150) DEFAULT 'MTBOSS Editorial',
  read_time VARCHAR(50) DEFAULT '5 min read',
  meta_title VARCHAR(255),
  meta_description TEXT,
  meta_keywords TEXT,
  is_published BOOLEAN DEFAULT TRUE,
  views_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE blogs ADD COLUMN IF NOT EXISTS external_id VARCHAR(160);
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS subtitle TEXT;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS introduction TEXT;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS featured_image_alt TEXT;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS status VARCHAR(32);
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS publish_date TIMESTAMPTZ;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS created_by_staff BIGINT;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS reviewed_by_staff BIGINT;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS approved_by INTEGER;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS published_by INTEGER;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS reviewer_department TEXT;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS reviewer_name TEXT;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS reviewer_hospital TEXT;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS reviewer_address TEXT;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS reviewer_phone TEXT;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS reviewer_website TEXT;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS sections_json JSONB;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS render_source VARCHAR(20) DEFAULT 'markdown';
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS focus_keyword TEXT;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS secondary_keywords TEXT;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS canonical_url TEXT;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS og_title TEXT;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS og_description TEXT;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS og_image_url TEXT;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS robots_index BOOLEAN DEFAULT TRUE;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS robots_follow BOOLEAN DEFAULT TRUE;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS schema_type VARCHAR(80) DEFAULT 'BlogPosting';
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS rejection_comment TEXT;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS import_id BIGINT;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS hero_json JSONB NOT NULL DEFAULT '{}'::JSONB;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS faqs_json JSONB NOT NULL DEFAULT '[]'::JSONB;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS related_content_json JSONB NOT NULL DEFAULT '[]'::JSONB;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS schema_json JSONB;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS validation_errors_json JSONB NOT NULL DEFAULT '[]'::JSONB;

UPDATE blogs
   SET status = CASE WHEN COALESCE(is_published, TRUE) THEN 'PUBLISHED' ELSE 'DRAFT' END
 WHERE status IS NULL OR BTRIM(status) = '';

-- Normalize the approval-state name used by the SEO Workspace workflow.
UPDATE blogs SET status = 'PENDING_APPROVAL' WHERE status = 'PENDING_REVIEW';

ALTER TABLE blogs ALTER COLUMN status SET DEFAULT 'DRAFT';
ALTER TABLE blogs ALTER COLUMN title TYPE TEXT;
ALTER TABLE blogs ALTER COLUMN content DROP NOT NULL;
ALTER TABLE blogs ALTER COLUMN content SET DEFAULT '';
ALTER TABLE blogs ALTER COLUMN status SET NOT NULL;

UPDATE blogs SET publish_date = created_at WHERE publish_date IS NULL AND created_at IS NOT NULL;
UPDATE blogs SET published_at = COALESCE(published_at, created_at) WHERE status = 'PUBLISHED' AND published_at IS NULL;
UPDATE blogs SET render_source = 'markdown' WHERE render_source IS NULL OR BTRIM(render_source) = '';

CREATE UNIQUE INDEX IF NOT EXISTS blogs_external_id_unique ON blogs (external_id) WHERE external_id IS NOT NULL AND external_id <> '';
CREATE INDEX IF NOT EXISTS blogs_status_publish_idx ON blogs (status, publish_date DESC);
CREATE INDEX IF NOT EXISTS blogs_category_idx ON blogs (category);
CREATE INDEX IF NOT EXISTS blogs_public_list_idx ON blogs (publish_date DESC, created_at DESC) WHERE status = 'PUBLISHED' AND is_published = TRUE;

CREATE TABLE IF NOT EXISTS blog_sections (
  id BIGSERIAL PRIMARY KEY,
  blog_id INTEGER NOT NULL REFERENCES blogs(id) ON DELETE CASCADE,
  heading TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS blog_sections_blog_idx ON blog_sections (blog_id, sort_order);

CREATE TABLE IF NOT EXISTS blog_content_blocks (
  id BIGSERIAL PRIMARY KEY,
  section_id BIGINT NOT NULL REFERENCES blog_sections(id) ON DELETE CASCADE,
  block_type VARCHAR(40) NOT NULL,
  content_json JSONB NOT NULL DEFAULT '{}'::JSONB,
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS blog_content_blocks_section_idx ON blog_content_blocks (section_id, sort_order);

CREATE TABLE IF NOT EXISTS blog_versions (
  id BIGSERIAL PRIMARY KEY,
  blog_id INTEGER NOT NULL REFERENCES blogs(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  snapshot_json JSONB NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
  change_comment TEXT,
  created_by_staff BIGINT,
  created_by_admin INTEGER,
  import_id BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (blog_id, version_number)
);
CREATE INDEX IF NOT EXISTS blog_versions_blog_status_idx ON blog_versions (blog_id, status, version_number DESC);
UPDATE blog_versions SET status = 'PENDING_APPROVAL' WHERE status = 'PENDING_REVIEW';

CREATE TABLE IF NOT EXISTS content_imports (
  id BIGSERIAL PRIMARY KEY,
  import_type VARCHAR(40) NOT NULL,
  original_filename TEXT,
  total_rows INTEGER NOT NULL DEFAULT 0,
  valid_rows INTEGER NOT NULL DEFAULT 0,
  warning_rows INTEGER NOT NULL DEFAULT 0,
  invalid_rows INTEGER NOT NULL DEFAULT 0,
  imported_rows INTEGER NOT NULL DEFAULT 0,
  status VARCHAR(30) NOT NULL DEFAULT 'PREVIEW',
  uploaded_by BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS content_imports_uploader_idx ON content_imports (uploaded_by, created_at DESC);

CREATE TABLE IF NOT EXISTS content_import_rows (
  id BIGSERIAL PRIMARY KEY,
  import_id BIGINT NOT NULL REFERENCES content_imports(id) ON DELETE CASCADE,
  row_number INTEGER NOT NULL,
  raw_data_json JSONB NOT NULL DEFAULT '{}'::JSONB,
  normalized_data_json JSONB NOT NULL DEFAULT '{}'::JSONB,
  validation_errors_json JSONB NOT NULL DEFAULT '[]'::JSONB,
  validation_warnings_json JSONB NOT NULL DEFAULT '[]'::JSONB,
  status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
  included BOOLEAN NOT NULL DEFAULT TRUE,
  conflict_action VARCHAR(30),
  target_entity_id VARCHAR(255),
  target_kind VARCHAR(40),
  UNIQUE (import_id, row_number)
);
CREATE INDEX IF NOT EXISTS content_import_rows_import_idx ON content_import_rows (import_id, row_number);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'blogs_import_id_fkey'
  ) THEN
    ALTER TABLE blogs
      ADD CONSTRAINT blogs_import_id_fkey
      FOREIGN KEY (import_id) REFERENCES content_imports(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'blog_versions_import_id_fkey'
  ) THEN
    ALTER TABLE blog_versions
      ADD CONSTRAINT blog_versions_import_id_fkey
      FOREIGN KEY (import_id) REFERENCES content_imports(id) ON DELETE SET NULL;
  END IF;
END $$;

ALTER TABLE seo_records ADD COLUMN IF NOT EXISTS page_path TEXT;
CREATE INDEX IF NOT EXISTS seo_records_type_entity_idx ON seo_records (entity_type, entity_id);
CREATE INDEX IF NOT EXISTS seo_records_page_path_idx ON seo_records (page_path);

CREATE TABLE IF NOT EXISTS seo_keywords (
  id BIGSERIAL PRIMARY KEY,
  keyword TEXT NOT NULL,
  entity_type VARCHAR(30),
  entity_id VARCHAR(255),
  page_path TEXT,
  intent VARCHAR(80),
  is_focus BOOLEAN NOT NULL DEFAULT FALSE,
  status VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
  created_by BIGINT,
  approved_by INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX IF NOT EXISTS seo_keywords_identity_idx
  ON seo_keywords (LOWER(keyword), COALESCE(entity_type, ''), COALESCE(entity_id, ''), COALESCE(page_path, ''));
CREATE INDEX IF NOT EXISTS seo_keywords_status_idx ON seo_keywords (status, updated_at DESC);

ALTER TABLE seo_keywords ADD COLUMN IF NOT EXISTS import_id BIGINT;
ALTER TABLE seo_redirects ADD COLUMN IF NOT EXISTS approval_status VARCHAR(32) DEFAULT 'PUBLISHED';
ALTER TABLE seo_redirects ADD COLUMN IF NOT EXISTS import_id BIGINT;
UPDATE seo_redirects SET approval_status = 'PUBLISHED' WHERE approval_status IS NULL;
ALTER TABLE seo_redirects ALTER COLUMN approval_status SET DEFAULT 'DRAFT';
ALTER TABLE seo_redirects ALTER COLUMN approval_status SET NOT NULL;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'seo_staff') THEN
    UPDATE seo_staff
       SET permissions = (
         SELECT ARRAY(
           SELECT DISTINCT permission
             FROM unnest(permissions || ARRAY[
               'seo.blog.create',
               'seo.blog.import',
               'seo.blog.submit',
               'seo.import',
               'seo.submit',
               'seo.keyword.view',
               'seo.keyword.edit',
               'seo.export'
             ]::text[]) AS permission
         )
       ),
           updated_at = NOW()
     WHERE deleted_at IS NULL
       AND 'seo.dashboard.view' = ANY(permissions);
  END IF;
END $$;
