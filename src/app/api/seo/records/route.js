import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireSeoStaff } from '@/lib/seo-auth';

export async function GET(req) {
  const staff = await requireSeoStaff(req, 'seo.dashboard.view');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const allowed = [];
  if (staff.permissions.includes('seo.page.view')) allowed.push('PAGE');
  if (staff.permissions.includes('seo.blog.view')) allowed.push('BLOG');
  if (staff.permissions.includes('seo.product.view')) allowed.push('PRODUCT');
  if (staff.permissions.includes('seo.service.view')) allowed.push('SERVICE');
  if (staff.permissions.includes('seo.image_alt.edit')) allowed.push('IMAGE');
  const result = allowed.length ? await pool.query(
    `SELECT r.id, r.entity_type, r.entity_id, r.live_fields, r.updated_at, r.published_at,
            s.full_name AS updated_by_name,
            c.id AS change_id, c.proposed_fields, c.status, c.rejection_comment, c.updated_at AS change_updated_at
       FROM seo_records r
       LEFT JOIN seo_staff s ON s.id = r.updated_by
       LEFT JOIN LATERAL (
         SELECT * FROM seo_changes x WHERE x.seo_record_id = r.id AND x.created_by = $1
         ORDER BY x.updated_at DESC LIMIT 1
       ) c ON TRUE
      WHERE r.entity_type = ANY($2::text[])
      ORDER BY COALESCE(c.updated_at, r.updated_at) DESC LIMIT 500`, [staff.id, allowed]
  ) : { rows: [] };
  const counts = await pool.query(
    `SELECT status, COUNT(*)::int AS count FROM seo_changes
      WHERE created_by = $1 GROUP BY status`, [staff.id]
  );
  return NextResponse.json({ success: true, data: result.rows, counts: Object.fromEntries(counts.rows.map((row) => [row.status, row.count])) });
}

