import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireAdmin } from '@/lib/agent-auth';

export async function GET(req) {
  const admin = await requireAdmin(req);
  if (!admin) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const pages = await pool.query(
    `SELECT p.id, p.slug, p.title, p.status, p.updated_at, p.published_at, p.rejection_comment,
            s.full_name AS created_by_name
       FROM seo_landing_pages p
       LEFT JOIN seo_staff s ON s.id = p.created_by_staff
      WHERE p.deleted_at IS NULL
        AND p.status IN ('PENDING_APPROVAL','APPROVED','PUBLISHED','UNPUBLISHED','REJECTED')
      ORDER BY p.updated_at DESC
      LIMIT 100`,
  );
  const versions = await pool.query(
    `SELECT v.id, v.page_id, v.version_number, v.status, v.created_at, p.slug, p.title
       FROM seo_landing_page_versions v
       JOIN seo_landing_pages p ON p.id = v.page_id
      WHERE v.status IN ('DRAFT','PENDING_APPROVAL','APPROVED')
      ORDER BY v.created_at DESC
      LIMIT 50`,
  );
  return NextResponse.json({ success: true, data: pages.rows, versions: versions.rows });
}
