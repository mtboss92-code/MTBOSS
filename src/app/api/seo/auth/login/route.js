import { effectiveSeoPermissions } from '@/lib/seo-policy';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import pool from '@/lib/db';
import { clearOtherAuthCookies } from '@/lib/auth';
import { requestIp, seoAudit, setSeoCookie, signSeoToken } from '@/lib/seo-auth';

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
const SAFE_ERROR = 'Invalid login ID or password.';

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const login = String(body.login || '').trim().toLowerCase();
  const password = String(body.password || '');
  if (!login || !password) return NextResponse.json({ success: false, error: 'Login ID and password are required.' }, { status: 400 });
  try {
    const ip = requestIp(req);
    if (ip) {
      const recent = await pool.query(
        `SELECT COUNT(*)::int AS count FROM seo_login_attempts
          WHERE ip_address = $1::inet AND succeeded = FALSE AND created_at > NOW() - INTERVAL '15 minutes'`, [ip]
      );
      if (Number(recent.rows[0]?.count || 0) >= 20) {
        return NextResponse.json({ success: false, error: 'Too many attempts. Try again later.' }, { status: 429 });
      }
    }
    const result = await pool.query(
      `SELECT id, full_name, login_id, email, password_hash, status, permissions, must_change_password,
              failed_login_attempts, locked_until, auth_version
         FROM seo_staff
        WHERE deleted_at IS NULL AND (LOWER(login_id) = $1 OR LOWER(email) = $1)
        LIMIT 1`, [login]
    );
    const staff = result.rows[0];
    if (!staff) {
      await bcrypt.compare(password, '$2b$12$wJaO4wFJ0VkWvP/e.t7ZmO.1x4.EiZjC/QrfJbVKBZ4lRO.x.H9qK');
      await pool.query(`INSERT INTO seo_login_attempts(login_key,ip_address,succeeded) VALUES($1,$2::inet,FALSE)`, [login, ip]);
      return NextResponse.json({ success: false, error: SAFE_ERROR }, { status: 401 });
    }
    if (staff.status !== 'ACTIVE') {
      await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'SEO_LOGIN_DENIED', targetType: 'SEO_STAFF', targetId: staff.id, req, metadata: { reason: 'inactive' } });
      return NextResponse.json({ success: false, error: 'This account is unavailable. Contact an administrator.' }, { status: 403 });
    }
    if (staff.locked_until && new Date(staff.locked_until) > new Date()) {
      return NextResponse.json({ success: false, error: 'Too many attempts. Try again later.' }, { status: 429 });
    }
    const valid = await bcrypt.compare(password, staff.password_hash);
    if (!valid) {
      const failed = Number(staff.failed_login_attempts || 0) + 1;
      await pool.query(
        `UPDATE seo_staff SET failed_login_attempts = $2::integer,
          locked_until = CASE WHEN $2::integer >= $3::integer
            THEN NOW() + make_interval(mins => $4::integer) ELSE NULL END,
          updated_at = NOW() WHERE id = $1`, [staff.id, failed, MAX_ATTEMPTS, LOCK_MINUTES]
      );
      await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'SEO_LOGIN_FAILED', targetType: 'SEO_STAFF', targetId: staff.id, req, metadata: { attempt: failed } });
      await pool.query(`INSERT INTO seo_login_attempts(login_key,ip_address,succeeded) VALUES($1,$2::inet,FALSE)`, [login, ip]);
      return NextResponse.json({ success: false, error: failed >= MAX_ATTEMPTS ? 'Too many attempts. Try again later.' : SAFE_ERROR }, { status: failed >= MAX_ATTEMPTS ? 429 : 401 });
    }
    await pool.query(
      `UPDATE seo_staff SET failed_login_attempts = 0, locked_until = NULL, last_login_at = NOW(), updated_at = NOW() WHERE id = $1`,
      [staff.id]
    );
    await pool.query(`INSERT INTO seo_login_attempts(login_key,ip_address,succeeded) VALUES($1,$2::inet,TRUE)`, [login, ip]);
    const remember = Boolean(body.remember);
    const token = signSeoToken(staff, remember);
    const response = NextResponse.json({
      success: true,
      user: { id: staff.id, name: staff.full_name, loginId: staff.login_id, email: staff.email, role: 'SEO_STAFF', permissions: effectiveSeoPermissions(staff.permissions), mustChangePassword: false },
      redirectTo: '/seo/dashboard',
    });
    clearOtherAuthCookies(response, 'seo-auth-token');
    setSeoCookie(response, token, remember);
    await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'SEO_LOGIN_SUCCEEDED', targetType: 'SEO_STAFF', targetId: staff.id, req });
    return response;
  } catch (error) {
    console.error('SEO login error:', error);
    return NextResponse.json({ success: false, error: 'Sign in is temporarily unavailable.' }, { status: 500 });
  }
}

