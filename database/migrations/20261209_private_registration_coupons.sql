CREATE TABLE IF NOT EXISTS private_registration_coupons (
  id BIGSERIAL PRIMARY KEY,
  code VARCHAR(64) NOT NULL UNIQUE,
  description TEXT,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('fixed', 'percentage')),
  discount_value NUMERIC(12,2) NOT NULL CHECK (discount_value > 0),
  maximum_discount NUMERIC(12,2),
  minimum_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  applicable_role TEXT NOT NULL DEFAULT 'both' CHECK (applicable_role IN ('vendor', 'supplier', 'both')),
  assigned_email VARCHAR(255),
  assigned_mobile VARCHAR(32),
  valid_from TIMESTAMPTZ,
  valid_until TIMESTAMPTZ,
  total_usage_limit INTEGER NOT NULL DEFAULT 1 CHECK (total_usage_limit > 0),
  per_user_usage_limit INTEGER NOT NULL DEFAULT 1 CHECK (per_user_usage_limit > 0),
  usage_count INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive','expired','used','archived')),
  created_by_admin_id TEXT,
  created_by_email VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS private_registration_coupons_status_idx ON private_registration_coupons(status, valid_from, valid_until);
CREATE TABLE IF NOT EXISTS coupon_redemptions (
  id BIGSERIAL PRIMARY KEY,
  coupon_id BIGINT NOT NULL REFERENCES private_registration_coupons(id) ON DELETE CASCADE,
  registration_type TEXT NOT NULL CHECK (registration_type IN ('vendor','supplier')),
  registration_id BIGINT,
  email VARCHAR(255) NOT NULL,
  mobile VARCHAR(32),
  original_amount NUMERIC(12,2) NOT NULL,
  discount_amount NUMERIC(12,2) NOT NULL,
  final_amount NUMERIC(12,2) NOT NULL,
  payment_order_id TEXT UNIQUE,
  payment_id TEXT,
  status TEXT NOT NULL CHECK (status IN ('reserved','redeemed','released')),
  reserved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reservation_expires_at TIMESTAMPTZ NOT NULL,
  redeemed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS coupon_redemptions_coupon_status_idx ON coupon_redemptions(coupon_id, status);
CREATE INDEX IF NOT EXISTS coupon_redemptions_user_status_idx ON coupon_redemptions(coupon_id, LOWER(email), mobile, status);
CREATE TABLE IF NOT EXISTS coupon_audit_log (
 id BIGSERIAL PRIMARY KEY, coupon_id BIGINT REFERENCES private_registration_coupons(id) ON DELETE SET NULL,
 actor_email TEXT, action TEXT NOT NULL, details JSONB NOT NULL DEFAULT '{}'::jsonb,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
