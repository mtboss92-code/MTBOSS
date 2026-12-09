import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireRole, unauthorized } from '@/lib/auth';
import { generateCouponCode, normalizeCouponCode } from '@/lib/private-registration-coupons';

function safe(row) { return row; }
export async function GET(req) {
  const admin = requireRole(req, 'admin'); if (!admin) return unauthorized();
  const { searchParams } = new URL(req.url); const q = `%${(searchParams.get('q') || '').slice(0,80)}%`;
  const status = searchParams.get('status') || '';
  const role = searchParams.get('role') || '';
  const r = await pool.query(`SELECT c.*, COUNT(rd.id)::int AS redemption_rows
    FROM private_registration_coupons c LEFT JOIN coupon_redemptions rd ON rd.coupon_id=c.id
    WHERE ($1='' OR c.status=$1) AND ($2='' OR c.applicable_role=$2 OR c.applicable_role='both')
      AND ($3='%%' OR c.code ILIKE $3 OR COALESCE(c.description,'') ILIKE $3)
    GROUP BY c.id ORDER BY c.created_at DESC LIMIT 500`, [status,role,q]);
  return NextResponse.json({ success:true, coupons:r.rows.map(safe) });
}
export async function POST(req) {
  const admin = requireRole(req, 'admin'); if (!admin) return unauthorized();
  try {
    const b = await req.json();
    const code = normalizeCouponCode(b.code || generateCouponCode());
    if (!/^[A-Z0-9]{4,64}$/.test(code)) throw new Error('Coupon code must be 4–64 uppercase letters or numbers.');
    if (!['fixed','percentage'].includes(b.discountType) || !['vendor','supplier','both'].includes(b.applicableRole)) throw new Error('Invalid coupon settings.');
    const value = Number(b.discountValue); const limit = Number(b.totalUsageLimit || 1); const perUser = Number(b.perUserUsageLimit || 1);
    if (!Number.isFinite(value) || value <= 0 || !Number.isInteger(limit) || limit < 1 || !Number.isInteger(perUser) || perUser < 1) throw new Error('Enter valid discount and usage limits.');
    const r = await pool.query(`INSERT INTO private_registration_coupons
      (code,description,discount_type,discount_value,maximum_discount,minimum_amount,applicable_role,assigned_email,assigned_mobile,valid_from,valid_until,total_usage_limit,per_user_usage_limit,created_by_admin_id,created_by_email)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`,
    [code,String(b.description||'').slice(0,1000)||null,b.discountType,value,b.maximumDiscount===''||b.maximumDiscount==null?null:Number(b.maximumDiscount),Number(b.minimumAmount||0),b.applicableRole,String(b.assignedEmail||'').trim().toLowerCase()||null,String(b.assignedMobile||'').replace(/\D/g,'')||null,b.validFrom||null,b.validUntil||null,limit,perUser,String(admin.id||''),admin.email||null]);
    await pool.query(`INSERT INTO coupon_audit_log(coupon_id,actor_email,action,details) VALUES($1,$2,'created',$3)`,[r.rows[0].id,admin.email,JSON.stringify({code})]);
    return NextResponse.json({success:true,coupon:r.rows[0]}, {status:201});
  } catch (e) { return NextResponse.json({success:false,error:e.code==='23505'?'That coupon code already exists.':e.message||'Could not create coupon.'},{status:400}); }
}
