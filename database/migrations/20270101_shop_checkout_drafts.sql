CREATE TABLE IF NOT EXISTS shop_checkout_drafts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  txnid TEXT UNIQUE,
  amount NUMERIC(12,2) NOT NULL,
  payload JSONB NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '24 hours'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS shop_checkout_drafts_pending_idx
  ON shop_checkout_drafts (expires_at)
  WHERE status = 'PENDING';
