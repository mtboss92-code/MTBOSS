import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { validateKeywordRecord } from '@/lib/content-import';
import { ensureBlogSchema } from '@/lib/blog-schema';

export async function GET(req) {
  const staff = await requireSeoStaff(req, 'seo.keyword.view');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  await ensureBlogSchema();
  const rows = await pool.query('SELECT id, keyword, entity_type, entity_id, page_path, intent, is_focus, status, updated_at FROM seo_keywords ORDER BY updated_at DESC LIMIT 300');
  const counts = await pool.query(`SELECT status, COUNT(*)::int AS count FROM seo_keywords GROUP BY status`);
  return NextResponse.json({ success: true, data: rows.rows, counts: Object.fromEntries(counts.rows.map((row) => [row.status, row.count])) });
}

export async function POST(req) {
  const staff = await requireSeoStaff(req, 'seo.keyword.edit');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  await ensureBlogSchema();
  const validated = validateKeywordRecord(await req.json().catch(() => ({})));
  if (validated.errors.length) return NextResponse.json({ success: false, errors: validated.errors }, { status: 400 });
  const data = validated.data;
  const saved = await pool.query(
    `INSERT INTO seo_keywords (keyword, entity_type, entity_id, page_path, intent, is_focus, status, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, 'DRAFT', $7) RETURNING id`,
    [data.keyword, data.entityType || null, data.entityId || data.entitySlug || null, data.pagePath || null, data.intent || null, data.isFocus, staff.id]
  );
  await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'KEYWORD_DRAFT_CREATED', targetType: 'KEYWORD', targetId: saved.rows[0].id, req, newValues: data });
  return NextResponse.json({ success: true, data: saved.rows[0] }, { status: 201 });
}
