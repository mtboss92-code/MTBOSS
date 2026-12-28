import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireRole, unauthorized } from '@/lib/auth';
import { ensureMaterialOrderSchema } from '@/lib/material-orders';

export async function GET(req, { params }) {
  if (!requireRole(req, 'admin')) return unauthorized();
  const { id } = await params;
  if (!/^\d+$/.test(id)) return NextResponse.json({ error: 'Invalid return ID' }, { status: 400 });
  try {
    await ensureMaterialOrderSchema();
    const result = await pool.query(`
      SELECT pr.*, me.material_type AS product_name, me.quantity_text, me.product_total,
             me.grand_total, me.wallet_used, me.shipping_cost, me.coupon_discount,
             me.payment_method, me.payment_status, me.amount_received, me.payment_gateway_id,
             me.status AS order_status, me.created_at AS order_created_at
        FROM product_returns pr JOIN material_enquiries me ON me.id = pr.order_id
       WHERE pr.id = $1`, [id]);
    if (!result.rows.length) return NextResponse.json({ error: 'Return request not found' }, { status: 404 });
    return NextResponse.json({ success: true, return: result.rows[0] }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('Admin return detail failed:', error);
    return NextResponse.json({ error: 'Unable to load return request' }, { status: 500 });
  }
}
