import {dispatchSettings} from '@/lib/dispatch-settings';
import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireRole, unauthorized } from '@/lib/auth';
import { getAdminOrderById } from '@/lib/orders-history';
import { ensureShipmentSchema } from '@/lib/shipment-schema';

function siteBase(req) {
  return String(process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || 'https://www.mtboss.in').replace(/\/$/, '');
}

export async function GET(req, { params }) {
  const admin = requireRole(req, 'admin');
  if (!admin) return unauthorized();
  try {
    await ensureShipmentSchema();
    const { id } = await params;
    const { rows: [order] } = await pool.query('SELECT id FROM material_enquiries WHERE id=$1', [id]);
    if (!order) return NextResponse.json({ success: false, error: 'Shop order not found' }, { status: 404 });
    const result = await pool.query(
      `SELECT id, order_id, tracking_token, courier_name, courier_awb, status,
              package_number, total_packages, shipping_address_snapshot, order_snapshot,
              label_version, created_at, packed_at, dispatched_at, updated_at
         FROM material_shipments WHERE order_id = $1 ORDER BY package_number`, [order.id]);
    return NextResponse.json({ success: true, shipments: result.rows.map((s) => ({ ...s, tracking_url: `${siteBase(req)}/track/${s.tracking_token}` })) });
  } catch (error) {
    console.error('GET order shipments error:', error);
    return NextResponse.json({ success: false, error: 'Unable to load shipment labels' }, { status: 500 });
  }
}

export async function POST(req, { params }) {
  const admin = requireRole(req, 'admin');
  if (!admin) return unauthorized();
  try {
    await ensureShipmentSchema();
    const { id } = await params;
    const order = await getAdminOrderById(id, { type: 'shop_order' });
    if (!order) return NextResponse.json({ success: false, error: 'Shop order not found' }, { status: 404 });
    if (['cancelled', 'rejected', 'payment_failed'].includes(order.status)) {
      return NextResponse.json({ success: false, error: 'A label cannot be generated for a cancelled or failed order.' }, { status: 409 });
    }
    const body = await req.json().catch(() => ({}));
    const packageNumber = Math.max(1, Math.min(100, Number.parseInt(body.package_number || '1', 10) || 1));
    const totalPackages = Math.max(packageNumber, Math.min(100, Number.parseInt(body.total_packages || '1', 10) || 1));
    const addressText = String(order.delivery_address || '').trim();
    const phone = String(order.customer_phone || '').trim();
    if (!order.customer_name || !phone || !addressText || !order.delivery_city || order.delivery_city === 'N/A') {
      return NextResponse.json({ success: false, error: 'Customer name, phone, delivery address and city are required before generating a label.' }, { status: 400 });
    }
    const pinCode = addressText.match(/\b[1-9]\d{5}\b/)?.[0] || String(body.pin_code ?? '').trim();
    if (!/^[1-9]\d{5}$/.test(pinCode)) return NextResponse.json({ error: 'Delivery address must include a valid six-digit PIN code.' }, { status: 400 });
    const address = { name: order.customer_name, phone, address: addressText, city: order.delivery_city, state: '', pin_code: pinCode, address_line_2: '' };
    const paymentRow = (await pool.query('SELECT payment_status,payment_method,variant_sku,variant_label FROM material_enquiries WHERE id=$1', [order.id])).rows[0];
    if (paymentRow.payment_method === 'ONLINE' && paymentRow.payment_status !== 'PAID') return NextResponse.json({ error: 'Online payment must be completed before shipping.' }, { status: 409 });
    const payment = String(paymentRow.payment_status || '').toUpperCase() === 'PAID' ? 'PREPAID' : 'COD';
    const snapshot = {
      sender: await dispatchSettings(),
      delivery_type: body.delivery_type === 'self' ? 'self' : 'courier',
      order_id: order.order_id,
      customer_name: order.customer_name,
      customer_phone: phone,
      customer_email: order.customer_email,
      payment_type: payment,
      cod_amount: payment === 'COD' && packageNumber === 1 ? Number(order.grand_total || 0) : 0,
      created_at: order.created_at,
      delivery_city: order.delivery_city,
      items: (order.items || []).map((item) => ({
        sku: paymentRow.variant_sku || '',
        name: item.name,
        variant: paymentRow.variant_label || [item.category, item.subcategory, item.brand].filter((v) => v && v !== 'N/A').join(' / '),
        quantity: item.quantity,
        unit: item.unit,
      })),
    };
    const token = randomBytes(32).toString('base64url');
    const client = await pool.connect();
    let shipment;
    let created = false;
    try {
      await client.query('BEGIN');
      await client.query('SELECT id FROM material_enquiries WHERE id=$1 FOR UPDATE', [order.id]);
      const existing = await client.query('SELECT * FROM material_shipments WHERE order_id=$1 AND package_number=$2 FOR UPDATE', [order.id, packageNumber]);
      if (existing.rows.length) {
        shipment = existing.rows[0];
      } else {
        const inserted = await client.query(
          `INSERT INTO material_shipments
             (order_id, tracking_token, courier_name, courier_awb, status, package_number, total_packages,
              shipping_address_snapshot, order_snapshot, created_by)
           VALUES ($1,$2,$3,$4,'label_created',$5,$6,$7::jsonb,$8::jsonb,$9) RETURNING *`,
          [order.id, token, String(body.courier_name || '').trim() || null, String(body.courier_awb || '').trim() || null,
            packageNumber, totalPackages, JSON.stringify(address), JSON.stringify(snapshot), admin.id || null]);
        shipment = inserted.rows[0];
        await client.query(`INSERT INTO material_shipment_events (shipment_id,status,note,actor_id,actor_name) VALUES ($1,'label_created','Shipping label generated',$2,$3)`, [shipment.id, admin.id || null, admin.name || admin.email || 'Admin']);
        created = true;
      }
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally { client.release(); }
    return NextResponse.json({ success: true, created, shipment: { ...shipment, tracking_url: `${siteBase(req)}/track/${shipment.tracking_token}` } }, { status: created ? 201 : 200 });
  } catch (error) {
    console.error('POST order shipment error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Unable to generate shipping label' }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  const admin = requireRole(req, 'admin');
  if (!admin) return unauthorized();
  try {
    await ensureShipmentSchema();
    const { id } = await params;
    const body = await req.json();
    const shipmentId = Number(body.shipment_id);
    if (!Number.isInteger(shipmentId) || shipmentId <= 0) return NextResponse.json({ success: false, error: 'Valid shipment_id required' }, { status: 400 });
    const status = String(body.status || '').toLowerCase();
    if (!['packed', 'dispatched', 'in_transit', 'out_for_delivery', 'delivered', 'cancelled', 'returned'].includes(status)) {
      return NextResponse.json({ success: false, error: 'Unsupported shipment status' }, { status: 400 });
    }
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const locked = await client.query('SELECT * FROM material_shipments WHERE id=$1 AND order_id=$2 FOR UPDATE', [shipmentId, id]);
      if (!locked.rows.length) { await client.query('ROLLBACK'); return NextResponse.json({ success: false, error: 'Shipment not found for this order' }, { status: 404 }); }
      const old = locked.rows[0];
      const transitions = { label_created: ['packed','cancelled'], packed: ['dispatched','cancelled'], dispatched: ['in_transit','out_for_delivery','delivered','returned'], in_transit: ['out_for_delivery','delivered','returned'], out_for_delivery: ['delivered','returned'], delivered: ['returned'], cancelled: [], returned: [] };
      if (!(transitions[old.status] || []).includes(status)) { await client.query('ROLLBACK'); return NextResponse.json({ error: 'Invalid shipment status transition.' }, { status: 409 }); }
      if (old.status === 'dispatched' && status === 'dispatched') { await client.query('ROLLBACK'); return NextResponse.json({ success: false, error: 'Shipment is already dispatched.' }, { status: 409 }); }
      if (status === 'dispatched' && old.order_snapshot?.delivery_type !== 'self' && !(body.courier_name || old.courier_name)) { await client.query('ROLLBACK'); return NextResponse.json({ success: false, error: 'Enter the courier name before dispatching.' }, { status: 400 }); }
      const courierName = body.courier_name === undefined ? old.courier_name : String(body.courier_name).trim() || null;
      const courierAwb = body.courier_awb === undefined ? old.courier_awb : String(body.courier_awb).trim() || null;
      const updated = await client.query(
        `UPDATE material_shipments SET status=$1,courier_name=$2,courier_awb=$3,
           packed_at=CASE WHEN $1='packed' THEN COALESCE(packed_at,NOW()) ELSE packed_at END,
           dispatched_at=CASE WHEN $1='dispatched' THEN COALESCE(dispatched_at,NOW()) ELSE dispatched_at END,
           updated_at=NOW() WHERE id=$4 RETURNING *`, [status,courierName,courierAwb,shipmentId]);
      const title = ({ packed:'Packed', dispatched:'Dispatched', in_transit:'In transit', out_for_delivery:'Out for delivery', delivered:'Delivered', cancelled:'Cancelled', returned:'Returned' })[status];
      await client.query(`INSERT INTO material_shipment_events (shipment_id,status,note,actor_id,actor_name) VALUES ($1,$2,$3,$4,$5)`, [shipmentId,status,String(body.note || title).slice(0,500),admin.id || null,admin.name || admin.email || 'Admin']);
      await client.query('COMMIT');
      return NextResponse.json({ success: true, shipment: updated.rows[0] });
    } catch (error) { await client.query('ROLLBACK'); throw error; }
    finally { client.release(); }
  } catch (error) {
    console.error('PATCH order shipment error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Unable to update shipment' }, { status: 500 });
  }
}
