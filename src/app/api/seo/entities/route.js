import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { entityPermission } from '@/lib/seo-policy';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { ownedSeoRecord, seoRecordVisibility } from '@/lib/seo-page-access';

const SOURCES = {
  BLOG: `SELECT id::text, title AS label, slug FROM blogs ORDER BY updated_at DESC LIMIT 300`,
  PRODUCT: `SELECT id::text, name AS label, product_url_slug AS slug FROM supplier_materials WHERE COALESCE(is_deleted, FALSE) = FALSE ORDER BY updated_at DESC LIMIT 300`,
  SERVICE: `SELECT id::text, title AS label, slug FROM primary_services ORDER BY updated_at DESC LIMIT 300`,
};

export async function GET(req) {
  const type = String(new URL(req.url).searchParams.get('type') || 'PAGE').toUpperCase();
  const staff = await requireSeoStaff(req, entityPermission(type, 'view'));
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  if (type === 'PAGE') {
    const params = [];
    const scope = seoRecordVisibility(staff, params);
    const result = await pool.query(
      `SELECT entity_id AS id, COALESCE(live_fields->>'label', entity_id) AS label, entity_id AS slug
         FROM seo_records r WHERE entity_type = 'PAGE' AND ${scope} ORDER BY updated_at DESC`, params
    );
    return NextResponse.json({ success: true, data: result.rows });
  }
  if (!SOURCES[type]) return NextResponse.json({ success: false, error: 'Unsupported entity type.' }, { status: 400 });
  try {
    const result = await pool.query(SOURCES[type]);
    return NextResponse.json({ success: true, data: result.rows });
  } catch {
    return NextResponse.json({ success: true, data: [] });
  }
}

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const type = String(body.entityType || '').toUpperCase();
  const staff = await requireSeoStaff(req, entityPermission(type, 'edit'));
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const entityId = String(body.entityId || '').trim();
  if (!entityId) return NextResponse.json({ success: false, error: 'Entity ID is required.' }, { status: 400 });
  // Page records are created when the page is published. Opening an existing
  // page must never upsert or return a different creator's metadata.
  if (type === 'PAGE') {
    const record = await pool.query(
      `SELECT r.* FROM seo_records r WHERE r.entity_type = 'PAGE' AND r.entity_id = $1 AND ${ownedSeoRecord('$2')}`,
      [entityId, staff.id]
    );
    if (!record.rowCount) return NextResponse.json({ success: false, error: 'SEO record not found.' }, { status: 404 });
    await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'SEO_RECORD_OPENED', targetType: type, targetId: entityId, req });
    return NextResponse.json({ success: true, data: record.rows[0] });
  }
  const result = await pool.query(
    `INSERT INTO seo_records (entity_type, entity_id, live_fields, created_by, updated_by)
     VALUES ($1,$2,$3::jsonb,$4,$4)
     ON CONFLICT (entity_type, entity_id) DO UPDATE SET updated_at = seo_records.updated_at
     RETURNING *`, [type, entityId, JSON.stringify({ label: body.label || entityId }), staff.id]
  );
  await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'SEO_RECORD_OPENED', targetType: type, targetId: entityId, req });
  return NextResponse.json({ success: true, data: result.rows[0] });
}

