import { NextResponse } from 'next/server';
import { requireSeoStaff, SEO_COOKIE, seoAudit } from '@/lib/seo-auth';

export async function POST(req) {
  const staff = await requireSeoStaff(req);
  if (staff) await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'SEO_LOGOUT', targetType: 'SEO_STAFF', targetId: staff.id, req });
  const response = NextResponse.json({ success: true });
  response.cookies.set(SEO_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
  return response;
}

