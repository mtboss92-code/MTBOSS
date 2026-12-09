import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireRole, unauthorized } from '@/lib/auth';
import { normalizeCouponCode } from '@/lib/private-registration-coupons';

export async function GET(req, { params }) {
  const admin = requireRole(req,'admin'); if (!admin) return unauthorized();
  const { id } = await params;
  const [coupon, history] = await Promise.all([
    pool.query('SELECT * FROM private_registration_coupons WHERE id=$1',[id]),
    pool.query('SELECT * FROM coupon_redemptions WHERE coupon_id=$1 ORDER BY created_at DESC LIMIT 500',[id]),
  ]);
  if (!coupon.rows[0]) return NextResponse.json({success:false,error:'Coupon not found.'},{status:404});
  return NextResponse.json({success:true,coupon:coupon.rows[0],history:history.rows});
}

export async function PATCH(req,{params}) {
  const admin=requireRole(req,'admin'); if(!admin)return unauthorized();
  const {id}=await params; const b=await req.json(); const client=await pool.connect();
  try {
    await client.query('BEGIN');
    const old=(await client.query('SELECT * FROM private_registration_coupons WHERE id=$1 FOR UPDATE',[id])).rows[0];
    if(!old){await client.query('ROLLBACK');return NextResponse.json({success:false,error:'Coupon not found.'},{status:404});}
    const usage=(await client.query("SELECT COUNT(*)::int AS n FROM coupon_redemptions WHERE coupon_id=$1 AND status IN ('reserved','redeemed')",[id])).rows[0].n;
    if(b.action==='delete'){
      if(Number(usage)>0){const a=await client.query("UPDATE private_registration_coupons SET status='archived',updated_at=NOW() WHERE id=$1 RETURNING *",[id]); await client.query("INSERT INTO coupon_audit_log(coupon_id,actor_email,action) VALUES($1,$2,'archived')",[id,admin.email]); await client.query('COMMIT');return NextResponse.json({success:true,coupon:a.rows[0]});}
      await client.query('DELETE FROM private_registration_coupons WHERE id=$1',[id]); await client.query("INSERT INTO coupon_audit_log(coupon_id,actor_email,action) VALUES($1,$2,'deleted')",[id,admin.email]); await client.query('COMMIT');return NextResponse.json({success:true});
    }
    const status=b.action==='activate'?'active':b.action==='deactivate'?'inactive':b.action==='expire'?'expired':b.action==='archive'?'archived':null;
    if(status){const r=await client.query('UPDATE private_registration_coupons SET status=$1,updated_at=NOW() WHERE id=$2 RETURNING *',[status,id]);await client.query("INSERT INTO coupon_audit_log(coupon_id,actor_email,action,details) VALUES($1,$2,$3,$4)",[id,admin.email,`status_${status}`,JSON.stringify({from:old.status,to:status})]);await client.query('COMMIT');return NextResponse.json({success:true,coupon:r.rows[0]});}
    if(Number(usage)>0){await client.query('ROLLBACK');return NextResponse.json({success:false,error:'Only unused coupons can be edited.'},{status:409});}
    const code=normalizeCouponCode(b.code||old.code);
    const value=Number(b.discountValue),limit=Number(b.totalUsageLimit||1),perUser=Number(b.perUserUsageLimit||1),minimum=Number(b.minimumAmount||0);
    if(!/^[A-Z0-9]{4,64}$/.test(code)||!['fixed','percentage'].includes(b.discountType)||!['vendor','supplier','both'].includes(b.applicableRole)||!Number.isFinite(value)||value<=0||!Number.isInteger(limit)||limit<1||!Number.isInteger(perUser)||perUser<1||!Number.isFinite(minimum)||minimum<0){await client.query('ROLLBACK');return NextResponse.json({success:false,error:'Enter valid coupon settings.'},{status:400});}
    const validFrom=b.validFrom||null,validUntil=b.validUntil||null;
    if(validFrom&&validUntil&&new Date(validFrom)>=new Date(validUntil)){await client.query('ROLLBACK');return NextResponse.json({success:false,error:'Expiry must be after the start date.'},{status:400});}
    const r=await client.query(`UPDATE private_registration_coupons SET code=$1,description=$2,discount_type=$3,discount_value=$4,maximum_discount=$5,minimum_amount=$6,applicable_role=$7,assigned_email=$8,assigned_mobile=$9,valid_from=$10,valid_until=$11,total_usage_limit=$12,per_user_usage_limit=$13,updated_at=NOW() WHERE id=$14 RETURNING *`,[code,String(b.description||'').slice(0,1000)||null,b.discountType,value,b.maximumDiscount==null||b.maximumDiscount===''?null:Number(b.maximumDiscount),minimum,b.applicableRole,String(b.assignedEmail||'').trim().toLowerCase()||null,String(b.assignedMobile||'').replace(/\D/g,'')||null,validFrom,validUntil,limit,perUser,id]);
    await client.query("INSERT INTO coupon_audit_log(coupon_id,actor_email,action) VALUES($1,$2,'updated')",[id,admin.email]);await client.query('COMMIT');return NextResponse.json({success:true,coupon:r.rows[0]});
  }catch(e){await client.query('ROLLBACK').catch(()=>{});return NextResponse.json({success:false,error:e.message||'Could not update coupon.'},{status:400});}finally{client.release();}
}
