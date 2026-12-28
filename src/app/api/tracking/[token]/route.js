import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { ensureShipmentSchema } from '@/lib/shipment-schema';

const hits = new Map();
const WINDOW_MS = 60_000;
const LIMIT = 60;

export async function GET(req, { params }) {
  const { token } = await params;
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(String(token || ''))) return NextResponse.json({ success: false, error: 'Tracking link not found' }, { status: 404 });
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const now = Date.now();
  if (hits.size > 10000) for (const [key, value] of hits) if (now - value.start >= WINDOW_MS) hits.delete(key);
  const bucketKey = ip;
  const bucket = hits.get(bucketKey);
  if (bucket && now - bucket.start < WINDOW_MS && bucket.count >= LIMIT) return NextResponse.json({ success: false, error: 'Too many tracking requests. Try again shortly.' }, { status: 429 });
  if (!bucket || now - bucket.start >= WINDOW_MS) hits.set(bucketKey, { start: now, count: 1 }); else bucket.count += 1;
  try {
    await ensureShipmentSchema();
    const result = await pool.query(
      `SELECT s.id, s.status, s.package_number, s.total_packages, s.created_at, s.packed_at, s.dispatched_at,
              s.courier_name, s.courier_awb, me.order_reference,
              COALESCE(me.created_at,s.created_at) AS order_created_at
         FROM material_shipments s JOIN material_enquiries me ON me.id=s.order_id
        WHERE s.tracking_token=$1 LIMIT 1`, [token]);
    if (!result.rows.length) return NextResponse.json({ success: false, error: 'Tracking link not found' }, { status: 404 });
    const shipment = result.rows[0];
    const events = await pool.query(`SELECT status,note,created_at FROM material_shipment_events WHERE shipment_id=$1 ORDER BY created_at ASC,id ASC`, [shipment.id]);
    const timeline = [
      { status: 'order_placed', title: 'Order placed', at: shipment.order_created_at },
      ...events.rows.map((event) => ({ status: event.status, title: ({ label_created: 'Label created', packed: 'Packed', dispatched: 'Dispatched', in_transit: 'In transit', out_for_delivery: 'Out for delivery', delivered: 'Delivered', cancelled: 'Cancelled', returned: 'Returned' })[event.status] || event.status.replace(/_/g, ' '), at: event.created_at })),
    ];
    return NextResponse.json({ success: true, shipment: { reference: shipment.order_reference, shipment_id: shipment.id, status: shipment.status, package_number: shipment.package_number, total_packages: shipment.total_packages, courier_name: shipment.courier_name, courier_awb: shipment.courier_awb, timeline } }, { headers: { 'Cache-Control': 'public, max-age=20, stale-while-revalidate=40' } });
  } catch (error) {
    console.error('Public tracking lookup failed:', error);
    return NextResponse.json({ success: false, error: 'Tracking is temporarily unavailable' }, { status: 500 });
  }
}
