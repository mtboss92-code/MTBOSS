import jwt from 'jsonwebtoken';
import pool from '@/lib/db';
import { getJwtSecret } from '@/lib/auth';
import { hasSeoPermission } from '@/lib/seo-policy';

export const SEO_COOKIE = 'seo-auth-token';

export function signSeoToken(staff, remember = false) {
  return jwt.sign(
    { id: staff.id, loginId: staff.login_id, role: 'SEO_STAFF', authVersion: Number(staff.auth_version || 0) },
    getJwtSecret(),
    { expiresIn: remember ? '7d' : '12h' }
  );
}

export function readSeoToken(req) {
  const header = req.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : req.cookies?.get?.(SEO_COOKIE)?.value;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, getJwtSecret());
    return payload.role === 'SEO_STAFF' ? payload : null;
  } catch {
    return null;
  }
}

export async function requireSeoStaff(req, permission) {
  const payload = readSeoToken(req);
  if (!payload?.id) return null;
  const result = await pool.query(
    `SELECT id, full_name, login_id, email, phone, profile_image, status, permissions,
            must_change_password, auth_version, last_login_at
       FROM seo_staff
      WHERE id = $1 AND deleted_at IS NULL`,
    [payload.id]
  );
  const staff = result.rows[0];
  if (!staff || staff.status !== 'ACTIVE' || Number(staff.auth_version) !== Number(payload.authVersion || 0)) return null;
  // First-login accounts may only call the password-change/session endpoints,
  // both of which authenticate without asking for a feature permission.
  if (permission && staff.must_change_password) return null;
  if (permission && !hasSeoPermission(staff, permission)) return null;
  return staff;
}

export function requestIp(req) {
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || req.headers.get('x-real-ip') || null;
}

export async function seoAudit({ actorType, actorId, action, targetType, targetId, req, oldValues, newValues, metadata }) {
  await pool.query(
    `INSERT INTO seo_audit_logs
       (actor_type, actor_id, action, target_type, target_id, ip_address, old_values, new_values, metadata)
     VALUES ($1, $2, $3, $4, $5, $6::inet, $7::jsonb, $8::jsonb, $9::jsonb)`,
    [actorType || 'UNKNOWN', actorId || null, action, targetType || null, targetId == null ? null : String(targetId),
      requestIp(req), oldValues ? JSON.stringify(oldValues) : null, newValues ? JSON.stringify(newValues) : null,
      JSON.stringify(metadata || {})]
  );
}

export function setSeoCookie(response, token, remember = false) {
  response.cookies.set(SEO_COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/',
    maxAge: remember ? 60 * 60 * 24 * 7 : 60 * 60 * 12,
  });
  return response;
}

