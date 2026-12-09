import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireAdmin } from '@/lib/agent-auth';

export async function GET(req) {
  const admin = requireAdmin(req);
  if (!admin) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const blogs = await pool.query(
    `SELECT b.id, b.slug, b.title, b.status, b.updated_at, b.rejection_comment, b.publish_date, s.full_name AS submitted_by_name,
            v.id AS version_id, v.status AS version_status, COALESCE(v.snapshot_json, to_jsonb(b)) AS preview_json,
            COALESCE((SELECT jsonb_agg(jsonb_build_object('id', h.id, 'version', h.version_number, 'createdAt', h.created_at) ORDER BY h.version_number DESC) FROM blog_versions h WHERE h.blog_id = b.id AND h.status = 'ARCHIVED'), '[]'::jsonb) AS archived_versions
       FROM blogs b
       LEFT JOIN seo_staff s ON s.id = b.created_by_staff
       LEFT JOIN LATERAL (
         SELECT id, status, snapshot_json FROM blog_versions
          WHERE blog_id = b.id AND status IN ('PENDING_APPROVAL', 'APPROVED')
          ORDER BY version_number DESC LIMIT 1
       ) v ON TRUE
      WHERE b.status IN ('PENDING_APPROVAL', 'APPROVED', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED') OR v.id IS NOT NULL
      ORDER BY CASE WHEN b.status = 'PENDING_APPROVAL' OR v.status = 'PENDING_APPROVAL' THEN 0 ELSE 1 END, b.updated_at DESC
      LIMIT 100`
  );
  const versions = await pool.query(
    `SELECT id, blog_id, version_number, status, created_at FROM blog_versions
      WHERE status = 'ARCHIVED' ORDER BY created_at DESC LIMIT 50`
  );
  const summary = await pool.query(
    `SELECT COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE status = 'PUBLISHED')::int AS published,
            COUNT(*) FILTER (WHERE status = 'PENDING_APPROVAL')::int AS pending
       FROM blogs`
  );
  return NextResponse.json({ success: true, data: blogs.rows, versions: versions.rows, summary: summary.rows[0] });
}
