import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getPackageById } from '@/lib/packages';
import { quotePrivateCoupon } from '@/lib/private-registration-coupons';

const attempts = new Map();
export async function POST(req) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const now = Date.now();
  const recent = (attempts.get(ip) || []).filter((time) => now - time < 60_000);
  if (recent.length >= 12) return NextResponse.json({ success: false, error: 'Please wait before trying again.' }, { status: 429 });
  recent.push(now); attempts.set(ip, recent);
  try {
    const { code, role, email, mobile, packageId } = await req.json();
    if (!['vendor','supplier'].includes(role) || !email || !mobile || !packageId) throw new Error('Coupon unavailable');
    const pkg = await getPackageById(packageId);
    if (!pkg) throw new Error('Coupon unavailable');
    const quote = await quotePrivateCoupon(pool, { code, role, email: String(email).trim().toLowerCase(), mobile: String(mobile), amount: Number(pkg.price) });
    return NextResponse.json({ success: true, originalAmount: quote.originalAmount, discountAmount: quote.discountAmount, finalAmount: quote.finalAmount });
  } catch {
    return NextResponse.json({ success: false, error: 'This coupon is invalid or unavailable.' }, { status: 400 });
  }
}
