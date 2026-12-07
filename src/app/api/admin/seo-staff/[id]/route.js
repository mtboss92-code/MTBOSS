import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import pool from '@/lib/db';
import { requireAdmin } from '@/lib/agent-auth';
import { sanitizePermissions } from '@/lib/seo-policy';
import { seoAudit } from '@/lib/seo-auth';

export async function PATCH(req, { params }) {
  const admin = requireAdmin(req);
  if (!admin) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const existingResult = await pool.query(
    `SELECT id, full_name, login_id, email, phone, profile_image, status, permissions,
            must_change_password, auth_version FROM seo_staff WHERE id = $1 AND deleted_at IS NULL`, [id]
  );
  const existing = existingResult.rows[0];
  if (!existing) return NextResponse.json({ success: false, error: 'SEO account not found.' }, { status: 404 });
  const body = await req.json();
  const status = ['ACTIVE', 'INACTIVE', 'BLOCKED'].includes(body.status) ? body.status : existing.status;
  const permissions = body.permissions == null ? existing.permissions : sanitizePermissions(body.permissions);
  const password = body.password ? String(body.password) : null;
  if (password && password.length < 10) return NextResponse.json({ success: false, error: 'Password must be at least 10 characters.' }, { status: 400 });
  const passwordHash = password ? await bcrypt.hash(password, 12) : null;
  try {
    const result = await pool.query(
      `UPDATE seo_staff SET
         full_name = COALESCE(NULLIF(TRIM($2), ''), full_name),
         login_id = COALESCE(NULLIF(LOWER(TRIM($3)), ''), login_id),
         email = $4, phone = $5, profile_image = $6, status = $7, permissions = $8::text[],
         must_change_password = COALESCE($9, must_change_password),
         password_hash = COALESCE($10, password_hash),
         auth_version = auth_version + CASE WHEN $10 IS NOT NULL OR $7 <> status OR $11::boolean THEN 1 ELSE 0 END,
         failed_login_attempts = CASE WHEN $7 = 'ACTIVE' THEN 0 ELSE failed_login_attempts END,
         locked_until = CASE WHEN $7 = 'ACTIVE' THEN NULL ELSE locked_until END,
         updated_by = $12, updated_at = NOW()
       WHERE id = $1
       RETURNING id, full_name, login_id, email, phone, profile_image, status, permissions,
                 must_change_password, auth_version, last_login_at, created_at, updated_at`,
      [id, body.fullName || null, body.loginId || null, body.email?.trim().toLowerCase() || null,
        body.phone?.trim() || null, body.profileImage || null, status, permissions,
        body.mustChangePassword == null ? null : Boolean(body.mustChangePassword), passwordHash,
        Boolean(body.forceLogout), admin.id]
    );
    const updated = result.rows[0];
    const action = password ? 'SEO_PASSWORD_RESET' : body.forceLogout ? 'SEO_SESSIONS_REVOKED' :
      existing.status !== updated.status ? 'SEO_ACCOUNT_STATUS_CHANGED' : 'SEO_ACCOUNT_UPDATED';
    await seoAudit({ actorType: 'ADMIN', actorId: admin.id, action, targetType: 'SEO_STAFF', targetId: id, req, oldValues: existing, newValues: updated });
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    if (error?.code === '23505') return NextResponse.json({ success: false, error: 'That login ID or email is already in use.' }, { status: 409 });
    console.error('Update SEO staff error:', error);
    return NextResponse.json({ success: false, error: 'Could not update SEO account.' }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  const admin = requireAdmin(req);
  if (!admin) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const result = await pool.query(
    `UPDATE seo_staff SET status = 'DELETED', deleted_at = NOW(), auth_version = auth_version + 1,
                          updated_by = $2, updated_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL RETURNING id, login_id`, [id, admin.id]
  );
  if (!result.rows[0]) return NextResponse.json({ success: false, error: 'SEO account not found.' }, { status: 404 });
  await seoAudit({ actorType: 'ADMIN', actorId: admin.id, action: 'SEO_ACCOUNT_DEACTIVATED', targetType: 'SEO_STAFF', targetId: id, req });
  return NextResponse.json({ success: true });
}

