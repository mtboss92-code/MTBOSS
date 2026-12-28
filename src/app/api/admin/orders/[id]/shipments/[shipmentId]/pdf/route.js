import {renderParcelLabel} from '@/lib/parcel-label.mjs';
import {dispatchSettings,senderWarning} from '@/lib/dispatch-settings';
import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireRole, unauthorized } from '@/lib/auth';
import { ensureShipmentSchema } from '@/lib/shipment-schema';

export const runtime = 'nodejs';

export async function GET(req, { params }) {
  const admin = requireRole(req, 'admin');
  if (!admin) return unauthorized();
  try {
    await ensureShipmentSchema();
    const { id, shipmentId } = await params;
    const result = await pool.query(
      `SELECT s.*, me.order_reference FROM material_shipments s
       JOIN material_enquiries me ON me.id=s.order_id
       WHERE s.id=$1 AND s.order_id=$2`, [shipmentId, id]);
    if (!result.rows.length) return NextResponse.json({ success: false, error: 'Shipment not found' }, { status: 404 });
    const shipment = result.rows[0];
    if (senderWarning(shipment.order_snapshot.sender)) {
      const sender = await dispatchSettings();
      if (senderWarning(sender)) return NextResponse.json({error:senderWarning(sender)}, {status:422});
      const saved = await pool.query(`UPDATE material_shipments SET order_snapshot=jsonb_set(order_snapshot,'{sender}',$1::jsonb)
        WHERE id=$2 AND order_snapshot->'sender' IS NOT DISTINCT FROM $3::jsonb RETURNING order_snapshot`,
        [JSON.stringify(sender), shipment.id, JSON.stringify(shipment.order_snapshot.sender)]);
      shipment.order_snapshot = saved.rows[0]?.order_snapshot || (await pool.query('SELECT order_snapshot FROM material_shipments WHERE id=$1',[shipment.id])).rows[0].order_snapshot;
    }
    const format = new URL(req.url).searchParams.get('format') === 'a4' ? 'a4' : 'thermal';
    const origin = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || 'https://www.mtboss.in';
    const body = await renderParcelLabel(shipment,format === 'thermal',new URL('/track/'+shipment.tracking_token,origin).href);
    return new NextResponse(body, { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `${new URL(req.url).searchParams.get('download') === '1' ? 'attachment' : 'inline'}; filename="mtboss-shipment-${shipment.id}-${format}.pdf"`, 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('GET shipment PDF error:', error);
    return NextResponse.json({ success: false, error: 'Unable to create shipping label PDF' }, { status: 500 });
  }
}
