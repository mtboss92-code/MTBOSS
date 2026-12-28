import pool from './db';
import { createInitializationGuard } from './api-utils';

export const ensureShipmentSchema = createInitializationGuard(async () => {
  const { rows } = await pool.query("SELECT to_regclass('material_shipments') AS shipments, to_regclass('material_shipment_events') AS events");
  if (rows[0].shipments && rows[0].events) return;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query("SELECT pg_advisory_xact_lock(hashtext('mtboss:material-shipments'))");
    await client.query(`CREATE TABLE IF NOT EXISTS material_shipments (
      id BIGSERIAL PRIMARY KEY,
      order_id INTEGER NOT NULL REFERENCES material_enquiries(id) ON DELETE CASCADE,
      tracking_token VARCHAR(96) NOT NULL UNIQUE,
      courier_name VARCHAR(160),
      courier_awb VARCHAR(160),
      status VARCHAR(40) NOT NULL DEFAULT 'label_created',
      package_number INTEGER NOT NULL DEFAULT 1,
      total_packages INTEGER NOT NULL DEFAULT 1,
      shipping_address_snapshot JSONB NOT NULL,
      order_snapshot JSONB NOT NULL,
      label_version INTEGER NOT NULL DEFAULT 1,
      created_by INTEGER,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      packed_at TIMESTAMPTZ,
      dispatched_at TIMESTAMPTZ,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(order_id, package_number)
    );

CREATE TABLE IF NOT EXISTS material_shipment_events (
      id BIGSERIAL PRIMARY KEY,
      shipment_id BIGINT NOT NULL REFERENCES material_shipments(id) ON DELETE CASCADE,
      status VARCHAR(40) NOT NULL,
      note TEXT,
      actor_role VARCHAR(30) NOT NULL DEFAULT 'admin',
      actor_id INTEGER,
      actor_name VARCHAR(180),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

CREATE INDEX IF NOT EXISTS material_shipments_order_idx ON material_shipments(order_id, package_number);

CREATE INDEX IF NOT EXISTS material_shipment_events_lookup_idx ON material_shipment_events(shipment_id, created_at ASC);
`);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}, undefined, 'material-shipments-v1');
