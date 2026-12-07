-- Dedicated SEO staff portal, granular permissions, review workflow, and immutable audit trail.
CREATE TABLE IF NOT EXISTS seo_staff (
  id BIGSERIAL PRIMARY KEY,
  full_name VARCHAR(160) NOT NULL,
  login_id VARCHAR(160) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(30),
  password_hash VARCHAR(255) NOT NULL,
  profile_image TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'BLOCKED', 'DELETED')),
  permissions TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  must_change_password BOOLEAN NOT NULL DEFAULT TRUE,
  failed_login_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  auth_version INTEGER NOT NULL DEFAULT 0,
  last_login_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Repair partially-created production tables before indexes/queries use them.
-- Every statement is additive and safe to run again on later deployments.
ALTER TABLE seo_staff ADD COLUMN IF NOT EXISTS full_name VARCHAR(160);
ALTER TABLE seo_staff ADD COLUMN IF NOT EXISTS login_id VARCHAR(160);
ALTER TABLE seo_staff ADD COLUMN IF NOT EXISTS email VARCHAR(255);
ALTER TABLE seo_staff ADD COLUMN IF NOT EXISTS phone VARCHAR(30);
ALTER TABLE seo_staff ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);
ALTER TABLE seo_staff ADD COLUMN IF NOT EXISTS profile_image TEXT;
ALTER TABLE seo_staff ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'ACTIVE';
ALTER TABLE seo_staff ADD COLUMN IF NOT EXISTS permissions TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE seo_staff ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN DEFAULT TRUE;
ALTER TABLE seo_staff ADD COLUMN IF NOT EXISTS failed_login_attempts INTEGER DEFAULT 0;
ALTER TABLE seo_staff ADD COLUMN IF NOT EXISTS locked_until TIMESTAMPTZ;
ALTER TABLE seo_staff ADD COLUMN IF NOT EXISTS auth_version INTEGER DEFAULT 0;
ALTER TABLE seo_staff ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ;
ALTER TABLE seo_staff ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE seo_staff ADD COLUMN IF NOT EXISTS created_by INTEGER REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE seo_staff ADD COLUMN IF NOT EXISTS updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE seo_staff ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE seo_staff ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

UPDATE seo_staff
   SET permissions = COALESCE(permissions, ARRAY[]::TEXT[]),
       status = COALESCE(NULLIF(status, ''), 'ACTIVE'),
       must_change_password = COALESCE(must_change_password, TRUE),
       failed_login_attempts = COALESCE(failed_login_attempts, 0),
       auth_version = COALESCE(auth_version, 0),
       created_at = COALESCE(created_at, NOW()),
       updated_at = COALESCE(updated_at, NOW());

CREATE UNIQUE INDEX IF NOT EXISTS seo_staff_login_id_unique ON seo_staff (LOWER(login_id)) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS seo_staff_email_unique ON seo_staff (LOWER(email)) WHERE email IS NOT NULL AND deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS seo_staff_status_idx ON seo_staff (status);

CREATE TABLE IF NOT EXISTS seo_login_attempts (
  id BIGSERIAL PRIMARY KEY,
  login_key VARCHAR(255),
  ip_address INET,
  succeeded BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS seo_login_attempts_ip_time_idx ON seo_login_attempts (ip_address, created_at DESC);

CREATE TABLE IF NOT EXISTS seo_password_reset_tokens (
  id BIGSERIAL PRIMARY KEY,
  staff_id BIGINT NOT NULL REFERENCES seo_staff(id) ON DELETE CASCADE,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS seo_password_reset_staff_idx ON seo_password_reset_tokens (staff_id, created_at DESC);

CREATE TABLE IF NOT EXISTS seo_records (
  id BIGSERIAL PRIMARY KEY,
  entity_type VARCHAR(30) NOT NULL CHECK (entity_type IN ('PAGE', 'BLOG', 'PRODUCT', 'SERVICE', 'IMAGE')),
  entity_id VARCHAR(255) NOT NULL,
  live_fields JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_by BIGINT REFERENCES seo_staff(id) ON DELETE SET NULL,
  updated_by BIGINT REFERENCES seo_staff(id) ON DELETE SET NULL,
  approved_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_at TIMESTAMPTZ,
  UNIQUE (entity_type, entity_id)
);

CREATE TABLE IF NOT EXISTS seo_changes (
  id BIGSERIAL PRIMARY KEY,
  seo_record_id BIGINT NOT NULL REFERENCES seo_records(id) ON DELETE CASCADE,
  proposed_fields JSONB NOT NULL DEFAULT '{}'::JSONB,
  status VARCHAR(20) NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'IN_REVIEW', 'APPROVED', 'REJECTED', 'PUBLISHED')),
  rejection_comment TEXT,
  created_by BIGINT NOT NULL REFERENCES seo_staff(id) ON DELETE RESTRICT,
  updated_by BIGINT REFERENCES seo_staff(id) ON DELETE SET NULL,
  reviewed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  approved_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ
);

CREATE UNIQUE INDEX IF NOT EXISTS seo_changes_open_draft_unique
  ON seo_changes (seo_record_id, created_by) WHERE status IN ('DRAFT', 'REJECTED');
CREATE INDEX IF NOT EXISTS seo_changes_status_idx ON seo_changes (status, updated_at DESC);

CREATE TABLE IF NOT EXISTS seo_redirects (
  id BIGSERIAL PRIMARY KEY,
  source_path TEXT NOT NULL UNIQUE,
  destination_path TEXT NOT NULL,
  status_code INTEGER NOT NULL DEFAULT 301 CHECK (status_code IN (301, 302, 307, 308)),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by BIGINT REFERENCES seo_staff(id) ON DELETE SET NULL,
  updated_by BIGINT REFERENCES seo_staff(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS seo_audit_logs (
  id BIGSERIAL PRIMARY KEY,
  actor_type VARCHAR(20) NOT NULL CHECK (actor_type IN ('ADMIN', 'SEO_STAFF', 'SYSTEM', 'UNKNOWN')),
  actor_id BIGINT,
  action VARCHAR(100) NOT NULL,
  target_type VARCHAR(50),
  target_id VARCHAR(255),
  ip_address INET,
  old_values JSONB,
  new_values JSONB,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS seo_audit_actor_idx ON seo_audit_logs (actor_type, actor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS seo_audit_target_idx ON seo_audit_logs (target_type, target_id, created_at DESC);

