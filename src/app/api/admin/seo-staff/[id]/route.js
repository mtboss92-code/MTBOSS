import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import pool from '@/lib/db';
import { requireAdmin } from '@/lib/agent-auth';
import { effectiveSeoPermissions } from '@/lib/seo-policy';
import { seoAudit } from '@/lib/seo-auth';

export async function PATCH(req, { params }) {
  const admin = requireAdmin(req);
  if (!admin) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  try {
    const { id } = await params;
    const existingResult = await pool.query(
      `SELECT id, full_name, login_id, email, phone, profile_image, status, permissions,
              must_change_password, auth_version FROM seo_staff WHERE id = $1 AND deleted_at IS NULL`, [id]
    );
    const existing = existingResult.rows[0];
    if (!existing) return NextResponse.json({ success: false, error: 'SEO account not found.' }, { status: 404 });

    const body = await req.json();
    const password = body.password ? String(body.password) : null;
    if (password && password.length < 10) return NextResponse.json({ success: false, error: 'Password must be at least 10 characters.' }, { status: 400 });
    if (password && body.confirmPassword != null && password !== String(body.confirmPassword)) {
      return NextResponse.json({ success: false, error: 'Passwords do not match.' }, { status: 400 });
    }

    const values = [id];
    const sets = [];
    const add = (column, value, cast = '') => {
      values.push(value);
      sets.push(`${column} = $${values.length}${cast}`);
    };

    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const loginId = typeof body.loginId === 'string' ? body.loginId.trim().toLowerCase() : '';
    if (fullName) add('full_name', fullName);
    if (loginId) add('login_id', loginId);
    if (Object.prototype.hasOwnProperty.call(body, 'email')) add('email', String(body.email || '').trim().toLowerCase() || null);
    if (Object.prototype.hasOwnProperty.call(body, 'phone')) add('phone', String(body.phone || '').trim() || null);
    if (Object.prototype.hasOwnProperty.call(body, 'profileImage')) add('profile_image', String(body.profileImage || '').trim() || null);

    const nextStatus = ['ACTIVE', 'INACTIVE', 'BLOCKED'].includes(body.status) ? body.status : existing.status;
    if (Object.prototype.hasOwnProperty.call(body, 'status')) add('status', nextStatus);
    if (body.permissions != null) add('permissions', effectiveSeoPermissions(body.permissions), '::text[]');
    const passwordHash = password ? await bcrypt.hash(password, 12) : null;
    if (passwordHash) add('password_hash', passwordHash);
    // SEO staff passwords are admin-managed. Never force a staff member into a self-service password flow.
    sets.push('must_change_password = FALSE');
    const revokeSessions = Boolean(passwordHash || body.forceLogout || nextStatus !== existing.status);
    if (revokeSessions) sets.push('auth_version = auth_version + 1');
    if (passwordHash || (nextStatus === 'ACTIVE' && nextStatus !== existing.status)) {
      sets.push('failed_login_attempts = 0', 'locked_until = NULL');
    }
    add('updated_by', admin.id);
    sets.push('updated_at = NOW()');

    const result = await pool.query(
      `UPDATE seo_staff SET ${sets.join(', ')} WHERE id = $1
       RETURNING id, full_name, login_id, email, phone, profile_image, status, permissions,
                 must_change_password, auth_version, last_login_at, created_at, updated_at`,
      values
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

