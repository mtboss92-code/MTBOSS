import pool from '@/lib/db';
import { createInitializationGuard } from '@/lib/api-utils';
import { getPublicAppOrigin } from '@/lib/public-app-url';

const ensurePayUIntentSchemaOnce = createInitializationGuard(async () => {
  await pool.query(`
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
    )
  `);

  await pool.query(`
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
      ADD COLUMN IF NOT EXISTS recheck_count INTEGER NOT NULL DEFAULT 0
  `);

  await pool.query(`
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
    )
  `);

  await pool.query(`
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
    )
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS payu_payment_intents_pending_recheck_idx
      ON payu_payment_intents (next_recheck_at)
      WHERE status IN ('PENDING', 'PENDING_VERIFICATION')
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS payu_payment_status_history_txnid_idx
      ON payu_payment_status_history (txnid, created_at DESC)
  `);
});

/** Schema is global; guard avoids CREATE TABLE round-trips on every request. */
export async function ensurePayUIntentSchema(_client = pool) {
  await ensurePayUIntentSchemaOnce();
}

export function newPayUTxnId(prefix = 'MTB') {
  return `${prefix}${Date.now()}${Math.random().toString(36).slice(2, 8)}`.slice(0, 50);
}

export async function createPayUIntent({
  txnid,
  purpose,
  entityId,
  packageId = null,
  amount,
  currency = 'INR',
  client = pool,
}) {
  await ensurePayUIntentSchema(client);
  const nextRecheck = new Date(Date.now() + 5 * 60 * 1000);
  await client.query(
    `INSERT INTO payu_payment_intents
       (txnid, purpose, entity_id, package_id, amount, currency, status, next_recheck_at)
     VALUES ($1, $2, $3, $4, $5, $6, 'PENDING', $7)`,
    [txnid, purpose, entityId, packageId, amount, currency, nextRecheck]
  );
}

export function getPayUCallbackUrl(req) {
  const origin = getPublicAppOrigin(req);
  if (!origin) throw new Error('Unable to determine the public PayU callback URL.');
  return `${origin}/api/payu/callback`;
}

export function getPayUWebhookUrl(req) {
  const origin = getPublicAppOrigin(req);
  if (!origin) throw new Error('Unable to determine the public PayU webhook URL.');
  return `${origin}/api/payu/webhook`;
}

export function computeNextRecheckAt(recheckCount = 0) {
  const count = Number(recheckCount) || 0;
  // 5 minutes, 15 minutes, 1 hour — then stop automatic rechecks
  const delaysMs = [5 * 60 * 1000, 15 * 60 * 1000, 60 * 60 * 1000];
  if (count >= delaysMs.length) return null;
  return new Date(Date.now() + delaysMs[count]);
}

export async function recordPayUStatusHistory({
  txnid,
  previousStatus,
  newStatus,
  source,
  actor = 'system',
  note = null,
  safeDetails = {},
  client = pool,
}) {
  await ensurePayUIntentSchema(client);
  await client.query(
    `INSERT INTO payu_payment_status_history
       (txnid, previous_status, new_status, source, actor, note, safe_details)
     VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)`,
    [
      String(txnid),
      previousStatus || null,
      String(newStatus),
      String(source),
      actor,
      note,
      JSON.stringify(safeDetails || {}),
    ]
  );
}

/**
 * Idempotent event insert. Returns { inserted, event }.
 */
export async function recordPayUEvent({
  txnid,
  source,
  eventKey,
  status,
  unmappedstatus,
  mihpayid,
  amount,
  payloadSafe,
  client = pool,
}) {
  await ensurePayUIntentSchema(client);
  const result = await client.query(
    `INSERT INTO payu_payment_events
       (txnid, source, event_key, status, unmappedstatus, mihpayid, amount, payload_safe)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)
     ON CONFLICT (event_key) DO NOTHING
     RETURNING *`,
    [
      String(txnid),
      String(source),
      String(eventKey),
      status || null,
      unmappedstatus || null,
      mihpayid || null,
      amount != null && amount !== '' ? Number(amount) : null,
      JSON.stringify(payloadSafe || {}),
    ]
  );

  if (result.rows[0]) {
    return { inserted: true, event: result.rows[0] };
  }

  const existing = await client.query(
    `SELECT * FROM payu_payment_events WHERE event_key = $1`,
    [String(eventKey)]
  );
  return { inserted: false, event: existing.rows[0] || null };
}

export async function markPayUEventProcessed(eventKey, client = pool) {
  await client.query(
    `UPDATE payu_payment_events SET processed = TRUE WHERE event_key = $1`,
    [String(eventKey)]
  );
}

export async function updateIntentGatewaySnapshot(txnid, snapshot, client = pool) {
  await ensurePayUIntentSchema(client);
  await client.query(
    `UPDATE payu_payment_intents
     SET gateway_id = COALESCE($2, gateway_id),
         mihpayid = COALESCE($2, mihpayid),
         unmappedstatus = COALESCE($3, unmappedstatus),
         error_code = COALESCE($4, error_code),
         error_message = COALESCE($5, error_message),
         field9 = COALESCE($6, field9),
         pg_type = COALESCE($7, pg_type),
         bank_ref_num = COALESCE($8, bank_ref_num),
         payment_mode = COALESCE($9, payment_mode),
         last_verified_at = COALESCE($10, last_verified_at),
         next_recheck_at = COALESCE($11, next_recheck_at),
         recheck_count = COALESCE($12, recheck_count)
     WHERE txnid = $1`,
    [
      String(txnid),
      snapshot.mihpayid || snapshot.gateway_id || null,
      snapshot.unmappedstatus || null,
      snapshot.error_code || snapshot.error || null,
      snapshot.error_message || snapshot.error_Message || null,
      snapshot.field9 || null,
      snapshot.pg_type || snapshot.PG_TYPE || null,
      snapshot.bank_ref_num || null,
      snapshot.payment_mode || snapshot.mode || null,
      snapshot.last_verified_at || null,
      snapshot.next_recheck_at || null,
      snapshot.recheck_count != null ? snapshot.recheck_count : null,
    ]
  );
}
