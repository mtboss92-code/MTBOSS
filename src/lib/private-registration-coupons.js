import { randomBytes } from 'node:crypto';

export function normalizeCouponCode(value) {
  return String(value || '').trim().toUpperCase().replace(/\s+/g, '');
}

export function calculateCouponDiscount(coupon, amount) {
  const fee = Number(amount);
  if (!Number.isFinite(fee) || fee <= 0) throw new Error('Coupon unavailable');
  if (fee < Number(coupon.minimum_amount || 0)) throw new Error('Coupon unavailable');
  let discount = coupon.discount_type === 'percentage'
    ? fee * Number(coupon.discount_value) / 100
    : Number(coupon.discount_value);
  if (coupon.discount_type === 'percentage' && coupon.maximum_discount != null) {
    discount = Math.min(discount, Number(coupon.maximum_discount));
  }
  discount = Math.min(fee, Math.max(0, Math.round((discount + Number.EPSILON) * 100) / 100));
  return { originalAmount: fee, discountAmount: discount, finalAmount: Math.max(0, Math.round((fee - discount) * 100) / 100) };
}

export function generateCouponCode() {
  return randomBytes(8).toString('hex').toUpperCase();
}

export async function quotePrivateCoupon(db, { code, role, email, mobile, amount }) {
  const normalized = normalizeCouponCode(code);
  if (!normalized || normalized.length > 64) throw new Error('Coupon unavailable');
  await db.query(`UPDATE coupon_redemptions SET status='released', updated_at=NOW()
    WHERE status='reserved' AND reservation_expires_at <= NOW()`);
  await db.query(`UPDATE private_registration_coupons SET status='expired',updated_at=NOW()
    WHERE status='active' AND valid_until IS NOT NULL AND valid_until <= NOW()`);
  const result = await db.query(`SELECT * FROM private_registration_coupons
    WHERE code=$1 AND status='active' AND (valid_from IS NULL OR valid_from <= NOW())
      AND (valid_until IS NULL OR valid_until > NOW())`, [normalized]);
  const coupon = result.rows[0];
  if (!coupon || !['both', role].includes(coupon.applicable_role)) throw new Error('Coupon unavailable');
  if (coupon.assigned_email && coupon.assigned_email.toLowerCase() !== String(email || '').toLowerCase()) throw new Error('Coupon unavailable');
  if (coupon.assigned_mobile && coupon.assigned_mobile.replace(/\D/g, '') !== String(mobile || '').replace(/\D/g, '')) throw new Error('Coupon unavailable');
  const counts = await db.query(`SELECT COUNT(*) FILTER (WHERE status='redeemed')::int AS used,
    COUNT(*) FILTER (WHERE status IN ('reserved','redeemed') AND (LOWER(email)=LOWER($2) OR (NULLIF($3,'') IS NOT NULL AND regexp_replace(COALESCE(mobile,''),'[^0-9]','','g')=regexp_replace($3,'[^0-9]','','g'))))::int AS user_used
    FROM coupon_redemptions WHERE coupon_id=$1`, [coupon.id, email, String(mobile || '')]);
  const { used, user_used } = counts.rows[0];
  if (Number(used) >= coupon.total_usage_limit || Number(user_used) >= coupon.per_user_usage_limit) throw new Error('Coupon unavailable');
  return { coupon, ...calculateCouponDiscount(coupon, amount) };
}

export async function reservePrivateCoupon(client, { code, role, email, mobile, amount, registrationId, txnid }) {
  if (!code) return null;
  const normalized = normalizeCouponCode(code);
  const locked = await client.query(`SELECT id FROM private_registration_coupons WHERE code=$1 FOR UPDATE`, [normalized]);
  if (!locked.rows[0]) throw new Error('Coupon unavailable');
  const quote = await quotePrivateCoupon(client, { code: normalized, role, email, mobile, amount });
  const active = await client.query(`SELECT COUNT(*)::int AS n FROM coupon_redemptions WHERE coupon_id=$1 AND status='reserved'`, [quote.coupon.id]);
  const used = await client.query(`SELECT COUNT(*)::int AS n FROM coupon_redemptions WHERE coupon_id=$1 AND status='redeemed'`, [quote.coupon.id]);
  const userCount = await client.query(`SELECT COUNT(*)::int AS n FROM coupon_redemptions WHERE coupon_id=$1 AND (LOWER(email)=LOWER($2) OR (NULLIF($3,'') IS NOT NULL AND regexp_replace(COALESCE(mobile,''),'[^0-9]','','g')=regexp_replace($3,'[^0-9]','','g'))) AND status IN ('reserved','redeemed')`, [quote.coupon.id,email,String(mobile||'')]);
  if (Number(active.rows[0].n) + Number(used.rows[0].n) >= quote.coupon.total_usage_limit || Number(userCount.rows[0].n) >= quote.coupon.per_user_usage_limit) throw new Error('Coupon unavailable');
  await client.query(`INSERT INTO coupon_redemptions
    (coupon_id,registration_type,registration_id,email,mobile,original_amount,discount_amount,final_amount,payment_order_id,status,reservation_expires_at)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,'reserved',NOW()+INTERVAL '30 minutes')`,
  [quote.coupon.id,role,registrationId,email,mobile,quote.originalAmount,quote.discountAmount,quote.finalAmount,txnid]);
  return quote;
}
