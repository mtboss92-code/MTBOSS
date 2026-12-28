import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireRole, unauthorized } from '@/lib/auth';
import { ensureMaterialOrderSchema } from '@/lib/material-orders';

export async function GET(req) {
  if (!requireRole(req, 'admin')) return unauthorized();
  try {
    await ensureMaterialOrderSchema();
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, Number.parseInt(searchParams.get('page') || '1', 10) || 1);
    const limit = 20;
    const status = searchParams.get('status') || 'active';
    const where = status === 'active' ? "WHERE pr.status NOT IN ('COMPLETED','REJECTED')" : status === 'all' ? '' : 'WHERE pr.status = $3';
    const values = status === 'active' || status === 'all' ? [limit, (page - 1) * limit] : [limit, (page - 1) * limit, status];
    const rows = await pool.query(`
      SELECT pr.*, me.material_type AS product_name, me.quantity_text, me.product_total,
             me.grand_total, me.wallet_used, me.shipping_cost, me.coupon_discount,
             me.payment_method, me.payment_status, me.amount_received, me.payment_gateway_id,
             me.status AS order_status, me.created_at AS order_created_at,
             COUNT(*) OVER()::integer AS total_count
        FROM product_returns pr JOIN material_enquiries me ON me.id = pr.order_id
        ${where} ORDER BY pr.created_at DESC, pr.id DESC LIMIT $1 OFFSET $2`, values);
    return NextResponse.json({ success: true, returns: rows.rows, total: rows.rows[0]?.total_count || 0, page }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('Admin returns list failed:', error);
    return NextResponse.json({ success: false, error: 'Unable to load return requests' }, { status: 500 });
  }
}
