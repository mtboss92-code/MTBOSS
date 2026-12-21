import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import pool from '@/lib/db';
import { requireAdmin } from '@/lib/agent-auth';
import { DEFAULT_SEO_PERMISSIONS, effectiveSeoPermissions } from '@/lib/seo-policy';
import { seoAudit } from '@/lib/seo-auth';

function publicStaff(row) {
  if (!row) return null;
  const { password_hash: _passwordHash, ...safe } = row;
  return safe;
}

export async function GET(req) {
  const admin = requireAdmin(req);
  if (!admin) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  try {
    const result = await pool.query(
      `SELECT id, full_name, login_id, email, phone, profile_image, status, permissions,
              must_change_password, failed_login_attempts, locked_until, last_login_at, created_at, updated_at
         FROM seo_staff WHERE deleted_at IS NULL ORDER BY created_at DESC`
    );
    return NextResponse.json({
      success: true,
      data: result.rows.map((row) => ({ ...row, permissions: effectiveSeoPermissions(row.permissions) })),
    });
  } catch (error) {
    console.error('Load SEO staff error:', error);
    const migrationMissing = error?.code === '42P01';
    return NextResponse.json(
      { success: false, error: migrationMissing ? 'SEO database migration has not been applied.' : 'Could not load SEO accounts.' },
      { status: migrationMissing ? 503 : 500 }
    );
  }
}

export async function POST(req) {
  const admin = requireAdmin(req);
  if (!admin) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  try {
    const body = await req.json();
    const fullName = String(body.fullName || '').trim();
    const loginId = String(body.loginId || '').trim().toLowerCase();
    const email = String(body.email || '').trim().toLowerCase() || null;
    const phone = String(body.phone || '').trim() || null;
    const password = String(body.password || '');
    const status = body.status === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE';
    if (!fullName || !loginId || !password) {
      return NextResponse.json({ success: false, error: 'Full name, login ID, and password are required.' }, { status: 400 });
    }
    if (password.length < 10) {
      return NextResponse.json({ success: false, error: 'Initial password must be at least 10 characters.' }, { status: 400 });
    }
    if (body.confirmPassword != null && password !== String(body.confirmPassword)) {
      return NextResponse.json({ success: false, error: 'Passwords do not match.' }, { status: 400 });
    }
    const duplicate = await pool.query(
      `SELECT
         EXISTS(SELECT 1 FROM seo_staff WHERE deleted_at IS NULL AND LOWER(login_id) = $1) AS login_exists,
         EXISTS(SELECT 1 FROM seo_staff WHERE deleted_at IS NULL AND $2::text IS NOT NULL AND LOWER(email) = $2) AS seo_email_exists`,
      [loginId, email]
    );
    const duplicateState = duplicate.rows[0] || {};
    if (duplicateState.login_exists) {
      return NextResponse.json({ success: false, field: 'loginId', error: 'This Login ID is already assigned to another SEO Staff account.' }, { status: 409 });
    }
    if (duplicateState.seo_email_exists) {
      return NextResponse.json({ success: false, field: 'email', error: 'This email is already assigned to another SEO Staff account.' }, { status: 409 });
    }
    const permissions = effectiveSeoPermissions(body.permissions?.length ? body.permissions : DEFAULT_SEO_PERMISSIONS);
    // Account-management permission is never granted implicitly.
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `INSERT INTO seo_staff
         (full_name, login_id, email, phone, password_hash, profile_image, status, permissions,
          must_change_password, created_by, updated_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8::text[],$9,$10,$10)
       RETURNING *`,
      [fullName, loginId, email, phone, passwordHash, body.profileImage || null, status, permissions,
        false, admin.id]
    );
    const staff = publicStaff(result.rows[0]);
    await seoAudit({ actorType: 'ADMIN', actorId: admin.id, action: 'SEO_ACCOUNT_CREATED', targetType: 'SEO_STAFF', targetId: staff.id, req, newValues: staff });
    return NextResponse.json({ success: true, data: staff }, { status: 201 });
  } catch (error) {
    if (error?.code === '23505') return NextResponse.json({ success: false, error: 'That login ID or email is already in use.' }, { status: 409 });
    console.error('Create SEO staff error:', error);
    return NextResponse.json({ success: false, error: 'Could not create SEO account.' }, { status: 500 });
  }
}

