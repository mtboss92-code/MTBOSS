import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import pool from '@/lib/db';
import { requireSeoStaff, SEO_COOKIE, seoAudit } from '@/lib/seo-auth';

export async function POST(req) {
  const staff = await requireSeoStaff(req);
  if (!staff) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const currentPassword = String(body.currentPassword || '');
  const newPassword = String(body.newPassword || '');
  if (newPassword.length < 10) return NextResponse.json({ success: false, error: 'New password must be at least 10 characters.' }, { status: 400 });
  if (newPassword !== String(body.confirmPassword || '')) return NextResponse.json({ success: false, error: 'New passwords do not match.' }, { status: 400 });
  const result = await pool.query('SELECT password_hash FROM seo_staff WHERE id = $1', [staff.id]);
  if (!await bcrypt.compare(currentPassword, result.rows[0]?.password_hash || '')) {
    return NextResponse.json({ success: false, error: 'Current password is incorrect.' }, { status: 400 });
  }
  const passwordHash = await bcrypt.hash(newPassword, 12);
  await pool.query(
    `UPDATE seo_staff SET password_hash = $2, must_change_password = FALSE, auth_version = auth_version + 1,
                          updated_at = NOW() WHERE id = $1`, [staff.id, passwordHash]
  );
  await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'SEO_PASSWORD_CHANGED', targetType: 'SEO_STAFF', targetId: staff.id, req });
  const response = NextResponse.json({ success: true, redirectTo: '/seo/login' });
  response.cookies.set(SEO_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
  return response;
}

