import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireSeoStaff } from '@/lib/seo-auth';
import { seoRecordVisibility } from '@/lib/seo-page-access';

export async function GET(req) {
  const staff = await requireSeoStaff(req, 'seo.audit.view');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const audit = await pool.query(
    `SELECT id, action, target_type, target_id, old_values, new_values, metadata, created_at
       FROM seo_audit_logs WHERE actor_type = 'SEO_STAFF' AND actor_id = $1
      ORDER BY created_at DESC LIMIT 200`, [staff.id]
  );
  const params = [];
  const scope = seoRecordVisibility(staff, params);
  const broken = await pool.query(
    `SELECT id, entity_type, entity_id, live_fields->>'canonicalUrl' AS url
       FROM seo_records r
      WHERE ${scope}
        AND (COALESCE(live_fields->>'canonicalUrl', '') = '' OR live_fields->>'canonicalUrl' !~ '^https?://')
      ORDER BY updated_at DESC LIMIT 100`, params
  );
  return NextResponse.json({ success: true, data: audit.rows, brokenLinks: broken.rows });
}

