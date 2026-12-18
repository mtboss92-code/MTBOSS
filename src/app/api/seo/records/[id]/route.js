import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { entityPermission, sanitizeSeoFields } from '@/lib/seo-policy';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { ownedSeoRecord } from '@/lib/seo-page-access';

export async function PUT(req, { params }) {
  const { id } = await params;
  const recordResult = await pool.query('SELECT id, entity_type, entity_id FROM seo_records WHERE id = $1', [id]);
  const record = recordResult.rows[0];
  if (!record) return NextResponse.json({ success: false, error: 'SEO record not found.' }, { status: 404 });
  const permission = entityPermission(record.entity_type, 'edit');
  const staff = await requireSeoStaff(req, permission);
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  if (record.entity_type === 'PAGE') {
    const owned = await pool.query(`SELECT 1 FROM seo_records r WHERE r.id = $1 AND ${ownedSeoRecord('$2')}`, [id, staff.id]);
    if (!owned.rowCount) return NextResponse.json({ success: false, error: 'SEO record not found.' }, { status: 404 });
  }
  const body = await req.json().catch(() => ({}));
  const fields = sanitizeSeoFields(body.fields, staff.permissions);
  if (!Object.keys(fields).length) return NextResponse.json({ success: false, error: 'No permitted SEO fields were supplied.' }, { status: 400 });
  const existing = await pool.query(
    `SELECT id, proposed_fields, status FROM seo_changes
      WHERE seo_record_id = $1 AND created_by = $2 AND status IN ('DRAFT','REJECTED')
      ORDER BY updated_at DESC LIMIT 1`, [id, staff.id]
  );
  let change;
  if (existing.rows[0]) {
    const result = await pool.query(
      `UPDATE seo_changes SET proposed_fields = $3::jsonb, status = 'DRAFT', rejection_comment = NULL,
                              updated_by = $2, updated_at = NOW()
        WHERE id = $1 RETURNING *`, [existing.rows[0].id, staff.id, JSON.stringify(fields)]
    );
    change = result.rows[0];
  } else {
    const result = await pool.query(
      `INSERT INTO seo_changes (seo_record_id, proposed_fields, status, created_by, updated_by)
       VALUES ($1,$2::jsonb,'DRAFT',$3,$3) RETURNING *`, [id, JSON.stringify(fields), staff.id]
    );
    change = result.rows[0];
  }
  await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'SEO_FIELDS_UPDATED', targetType: record.entity_type, targetId: record.entity_id, req, oldValues: existing.rows[0]?.proposed_fields, newValues: fields });
  return NextResponse.json({ success: true, data: change });
}

