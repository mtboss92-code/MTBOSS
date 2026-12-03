-- PayU payment verification, webhook idempotency, and status audit history.
-- Also applied at runtime by src/lib/payu-intents.js (ensurePayUIntentSchema).

CREATE TABLE IF NOT EXISTS payu_payment_intents (
  id BIGSERIAL PRIMARY KEY,
  txnid TEXT NOT NULL UNIQUE,
  purpose TEXT NOT NULL,
  entity_id INTEGER NOT NULL,
  package_id TEXT,
  amount NUMERIC(12,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL DEFAULT 'PENDING',
  gateway_id TEXT,
  mihpayid TEXT,
  unmappedstatus TEXT,
  error_code TEXT,
  error_message TEXT,
  field9 TEXT,
  pg_type TEXT,
  bank_ref_num TEXT,
  payment_mode TEXT,
  last_verified_at TIMESTAMPTZ,
  next_recheck_at TIMESTAMPTZ,
  recheck_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

ALTER TABLE payu_payment_intents
  ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'INR',
  ADD COLUMN IF NOT EXISTS mihpayid TEXT,
  ADD COLUMN IF NOT EXISTS unmappedstatus TEXT,
  ADD COLUMN IF NOT EXISTS error_code TEXT,
  ADD COLUMN IF NOT EXISTS error_message TEXT,
  ADD COLUMN IF NOT EXISTS field9 TEXT,
  ADD COLUMN IF NOT EXISTS pg_type TEXT,
  ADD COLUMN IF NOT EXISTS bank_ref_num TEXT,
  ADD COLUMN IF NOT EXISTS payment_mode TEXT,
  ADD COLUMN IF NOT EXISTS last_verified_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS next_recheck_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS recheck_count INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS payu_payment_events (
  id BIGSERIAL PRIMARY KEY,
  txnid TEXT NOT NULL,
  source TEXT NOT NULL,
  event_key TEXT NOT NULL,
  status TEXT,
  unmappedstatus TEXT,
  mihpayid TEXT,
  amount NUMERIC(12,2),
  payload_safe JSONB NOT NULL DEFAULT '{}'::jsonb,
  processed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_key)
);

CREATE TABLE IF NOT EXISTS payu_payment_status_history (
  id BIGSERIAL PRIMARY KEY,
  txnid TEXT NOT NULL,
  previous_status TEXT,
  new_status TEXT NOT NULL,
  source TEXT NOT NULL,
  actor TEXT,
  note TEXT,
  safe_details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS payu_payment_intents_pending_recheck_idx
  ON payu_payment_intents (next_recheck_at)
  WHERE status IN ('PENDING', 'PENDING_VERIFICATION');

CREATE INDEX IF NOT EXISTS payu_payment_status_history_txnid_idx
  ON payu_payment_status_history (txnid, created_at DESC);
