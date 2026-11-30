-- Harden password-reset OTP storage and add persistent request throttling.
ALTER TABLE password_reset_otps
  ADD COLUMN IF NOT EXISTS otp_hash TEXT,
  ADD COLUMN IF NOT EXISTS attempts INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS delivery_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS used_at TIMESTAMPTZ;

-- Raw reset codes must never be retained.
ALTER TABLE password_reset_otps DROP COLUMN IF EXISTS otp;
-- Invalidate every pre-migration code; legacy rows cannot be safely verified
-- after raw-code removal.
DELETE FROM password_reset_otps;
ALTER TABLE password_reset_otps ALTER COLUMN otp_hash SET NOT NULL;

CREATE TABLE IF NOT EXISTS password_reset_requests (
  id BIGSERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  request_ip VARCHAR(64) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_password_reset_requests_email_created
  ON password_reset_requests (email, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_password_reset_requests_ip_created
  ON password_reset_requests (request_ip, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_password_reset_otps_active
  ON password_reset_otps (email, created_at DESC)
  WHERE used = FALSE;
