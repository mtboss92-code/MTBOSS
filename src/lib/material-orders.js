import pool from '@/lib/db';
import { createInitializationGuard } from '@/lib/api-utils';

export const MATERIAL_ORDER_STATUSES = [
    'open',
    'accepted',
    'confirmed',
    'processing',
    'packed',
    'dispatched',
    'out_for_delivery',
    'delivered',
    'fulfilled',
    'cancelled',
    'returned',
];

export const MATERIAL_ORDER_STATUS_LABELS = {
    open: 'Order Placed',
    accepted: 'Accepted',
    confirmed: 'Confirmed',
    processing: 'Processing',
    packed: 'Packed',
    dispatched: 'Dispatched',
    out_for_delivery: 'Out for Delivery',
    delivered: 'Delivered',
    fulfilled: 'Delivered',
    cancelled: 'Cancelled',
    returned: 'Returned',
};

export const MATERIAL_RETURN_STATUSES = [
    'NONE',
    'REQUESTED',
    'APPROVED',
    'PICKED_UP',
    'INSPECTED',
    'PROCESSING',
    'COMPLETED',
    'REJECTED',
];

export const MATERIAL_RETURN_REASONS = [
    'Damaged or broken material',
    'Wrong item / wrong specification delivered',
    'Shortage / quantity mismatch',
    'Defective or poor quality',
    'Packaging damaged in transit',
    'Change of mind (unused, sealed)',
    'Other',
];

/** Max days after delivery to request a return (policy default window). */
export const MATERIAL_RETURN_WINDOW_DAYS = 7;

/** Buyer may cancel freely before dispatch (policy Section 3). */
export const BUYER_CANCELABLE_STATUSES = [
    'open',
    'accepted',
    'confirmed',
    'processing',
    'packed',
];

export const RETURN_FLOW_STEPS = [
    { key: 'REQUESTED', label: 'Requested' },
    { key: 'APPROVED', label: 'Approved' },
    { key: 'PICKED_UP', label: 'Picked up' },
    { key: 'INSPECTED', label: 'Inspected' },
    { key: 'PROCESSING', label: 'Processing' },
    { key: 'COMPLETED', label: 'Completed' },
];

export const ensureMaterialOrderSchema = createInitializationGuard(async() => {
    await pool.query(`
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
      )
    `);
    await pool.query(`CREATE INDEX IF NOT EXISTS shop_checkout_drafts_pending_idx ON shop_checkout_drafts (expires_at) WHERE status = 'PENDING'`);
    await pool.query(`
    CREATE TABLE IF NOT EXISTS material_enquiries (
      id SERIAL PRIMARY KEY,
      user_name VARCHAR(255) NOT NULL,
      user_phone VARCHAR(20) NOT NULL,
      user_email VARCHAR(255),
      category_name VARCHAR(255) NOT NULL,
      category_emoji TEXT DEFAULT '',
      material_type VARCHAR(255),
      subcategory_name VARCHAR(255),
      brand_company VARCHAR(255),
      quantity_text VARCHAR(255),
      order_unit VARCHAR(100),
      delivery_date DATE,
      delivery_address TEXT,
      latitude DECIMAL(10,8),
      longitude DECIMAL(11,8),
      message TEXT,
      selected_city VARCHAR(100),
      order_intent VARCHAR(20),
      shipping_cost NUMERIC(12,2) DEFAULT 0,
      shipping_breakdown JSONB DEFAULT '[]'::jsonb,
      product_total NUMERIC(12,2) DEFAULT 0,
      grand_total NUMERIC(12,2) DEFAULT 0,
      status VARCHAR(50) DEFAULT 'open',
      accepted_by_supplier_id INTEGER,
      accepted_at TIMESTAMP,
      fulfilled_at TIMESTAMP,
      amount_received NUMERIC(10,2),
      admin_commission NUMERIC(10,2),
      supplier_notes TEXT,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )
  `);
   
    await pool.query(`
    ALTER TABLE material_enquiries
      ADD COLUMN IF NOT EXISTS billing_gstin VARCHAR(15),
      ADD COLUMN IF NOT EXISTS user_id INTEGER,
      ADD COLUMN IF NOT EXISTS order_reference VARCHAR(40),
      ADD COLUMN IF NOT EXISTS assigned_role VARCHAR(30),
      ADD COLUMN IF NOT EXISTS assigned_entity_id INTEGER,
      ADD COLUMN IF NOT EXISTS status_note TEXT,
      ADD COLUMN IF NOT EXISTS estimated_delivery_date DATE,
      ADD COLUMN IF NOT EXISTS order_intent VARCHAR(20),
      ADD COLUMN IF NOT EXISTS shipping_cost NUMERIC(12,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS shipping_breakdown JSONB DEFAULT '[]'::jsonb,
      ADD COLUMN IF NOT EXISTS product_total NUMERIC(12,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS grand_total NUMERIC(12,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS wallet_used NUMERIC(12,2) NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS wallet_redeem_status VARCHAR(30) NOT NULL DEFAULT 'NONE',
      ADD COLUMN IF NOT EXISTS payment_method VARCHAR(50) DEFAULT 'COD',
      ADD COLUMN IF NOT EXISTS payment_status VARCHAR(50) DEFAULT 'PENDING',
      ADD COLUMN IF NOT EXISTS payment_gateway VARCHAR(50),
      ADD COLUMN IF NOT EXISTS payment_gateway_id VARCHAR(255),
      ADD COLUMN IF NOT EXISTS payment_completed_at TIMESTAMP,
      ADD COLUMN IF NOT EXISTS return_status VARCHAR(40) DEFAULT 'NONE',
      ADD COLUMN IF NOT EXISTS return_reason VARCHAR(100),
      ADD COLUMN IF NOT EXISTS return_action VARCHAR(30),
      ADD COLUMN IF NOT EXISTS return_requested_at TIMESTAMP,
      ADD COLUMN IF NOT EXISTS return_details JSONB DEFAULT '{}'::jsonb
  `);
    await pool.query(`
    UPDATE material_enquiries
       SET order_reference = 'MO-' || TO_CHAR(COALESCE(created_at, NOW()), 'YYYYMMDD') || '-' || LPAD(id::TEXT, 6, '0')
     WHERE order_reference IS NULL OR TRIM(order_reference) = ''
  `);
    await pool.query(`
    UPDATE material_enquiries
       SET assigned_role = 'supplier',
           assigned_entity_id = accepted_by_supplier_id
     WHERE accepted_by_supplier_id IS NOT NULL
       AND (assigned_role IS NULL OR assigned_entity_id IS NULL)
  `);
    await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS material_enquiries_order_reference_uidx
    ON material_enquiries (order_reference)
  `);
    await pool.query(`
    CREATE INDEX IF NOT EXISTS material_enquiries_user_idx
    ON material_enquiries (user_id, created_at DESC)
  `);
    await pool.query(`
    CREATE INDEX IF NOT EXISTS material_enquiries_assignment_idx
    ON material_enquiries (assigned_role, assigned_entity_id, created_at DESC)
  `);
    await pool.query(`
    CREATE TABLE IF NOT EXISTS material_order_events (
      id BIGSERIAL PRIMARY KEY,
      order_id INTEGER NOT NULL REFERENCES material_enquiries(id) ON DELETE CASCADE,
      status VARCHAR(50) NOT NULL,
      title VARCHAR(160) NOT NULL,
      note TEXT,
      actor_role VARCHAR(30) NOT NULL,
      actor_id INTEGER,
      actor_name VARCHAR(180),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
    await pool.query(`
    CREATE INDEX IF NOT EXISTS material_order_events_order_idx
    ON material_order_events (order_id, created_at ASC, id ASC)
  `);
    await pool.query(`
    CREATE TABLE IF NOT EXISTS product_returns (
      id BIGSERIAL PRIMARY KEY,
      order_id INTEGER NOT NULL REFERENCES material_enquiries(id) ON DELETE CASCADE,
      order_reference VARCHAR(40),
      user_id INTEGER,
      customer_name VARCHAR(255),
      customer_phone VARCHAR(40),
      reason VARCHAR(160) NOT NULL,
      description TEXT,
      proof_images JSONB NOT NULL DEFAULT '[]'::jsonb,
      action_type VARCHAR(30) NOT NULL DEFAULT 'REPLACEMENT',
      refund_preference VARCHAR(30) DEFAULT 'WALLET',
      upi_id VARCHAR(120),
      status VARCHAR(40) NOT NULL DEFAULT 'REQUESTED',
      refund_amount NUMERIC(12,2) DEFAULT 0,
      refund_status VARCHAR(40) DEFAULT 'NONE',
      admin_notes TEXT,
      pickup_date DATE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
    await pool.query(`
    CREATE INDEX IF NOT EXISTS product_returns_order_idx
    ON product_returns (order_id, created_at DESC)
  `);
    await pool.query(`
    CREATE INDEX IF NOT EXISTS product_returns_status_idx
    ON product_returns (status, created_at DESC)
  `);
    await pool.query(`
    INSERT INTO material_order_events
      (order_id, status, title, note, actor_role, actor_name, created_at)
    SELECT me.id, me.status,
           CASE me.status
             WHEN 'fulfilled' THEN 'Delivered'
             WHEN 'accepted' THEN 'Accepted'
             WHEN 'cancelled' THEN 'Cancelled'
             WHEN 'returned' THEN 'Returned'
             ELSE 'Order placed'
           END,
           me.status_note, 'system', 'MTBOSS', COALESCE(me.created_at, NOW())
      FROM material_enquiries me
     WHERE NOT EXISTS (
       SELECT 1 FROM material_order_events event WHERE event.order_id = me.id
     )
  `);
});

export async function addMaterialOrderEvent(client, {
    orderId,
    status,
    title,
    note = null,
    actorRole,
    actorId = null,
    actorName = null,
}) {
    const inserted = await client.query(
        `INSERT INTO material_order_events
      (order_id, status, title, note, actor_role, actor_id, actor_name)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING id`, [orderId, status, title, note, actorRole, actorId, actorName]
    );
    try {
        const { notifyUserForMaterialOrderEvent } = await
        import ('@/lib/user-notifications');
        await notifyUserForMaterialOrderEvent(client, orderId, {
            status,
            title,
            note,
            eventId: inserted.rows[0] ? inserted.rows[0].id : null,
        });
    } catch (notifyError) {
        console.error('User notification for order event failed:', notifyError);
    }
}

export function materialOrderStatusLabel(status) {
    return MATERIAL_ORDER_STATUS_LABELS[status] || status;
}
