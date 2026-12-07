import { NextResponse } from 'next/server';
import { requireSeoStaff, SEO_COOKIE } from '@/lib/seo-auth';

export async function GET(req) {
  const staff = await requireSeoStaff(req);
  if (!staff) {
    const response = NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    response.cookies.set(SEO_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
    return response;
  }
  return NextResponse.json({ success: true, user: {
    id: staff.id, name: staff.full_name, loginId: staff.login_id, email: staff.email, phone: staff.phone,
    profileImage: staff.profile_image, role: 'SEO_STAFF', permissions: staff.permissions,
    mustChangePassword: staff.must_change_password,
  } });
}

