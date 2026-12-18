import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { ownedSeoRecord } from '@/lib/seo-page-access';

export async function POST(req, { params }) {
  const staff = await requireSeoStaff(req, 'seo.dashboard.view');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const result = await pool.query(
    `UPDATE seo_changes c SET status = 'IN_REVIEW', updated_at = NOW()
      FROM seo_records r
     WHERE c.id = $1 AND c.seo_record_id = r.id AND c.created_by = $2 AND c.status IN ('DRAFT','REJECTED')
       AND ${ownedSeoRecord('$2')}
     RETURNING c.*, r.entity_type, r.entity_id`, [id, staff.id]
  );
  const change = result.rows[0];
  if (!change) return NextResponse.json({ success: false, error: 'Draft not found or already submitted.' }, { status: 409 });
  if (staff.permissions.includes('seo.publish')) {
    await pool.query(
      `UPDATE seo_records SET live_fields = $2::jsonb, updated_by = $3, updated_at = NOW(), published_at = NOW() WHERE id = $1`,
      [change.seo_record_id, JSON.stringify(change.proposed_fields), staff.id]
    );
    await pool.query(`UPDATE seo_changes SET status = 'PUBLISHED', published_at = NOW(), updated_at = NOW() WHERE id = $1`, [change.id]);
    await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'SEO_CHANGE_PUBLISHED', targetType: change.entity_type, targetId: change.entity_id, req, newValues: change.proposed_fields });
    return NextResponse.json({ success: true, status: 'PUBLISHED' });
  }
  await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'SEO_CHANGE_SUBMITTED', targetType: change.entity_type, targetId: change.entity_id, req, newValues: change.proposed_fields });
  return NextResponse.json({ success: true, status: 'IN_REVIEW' });
}

