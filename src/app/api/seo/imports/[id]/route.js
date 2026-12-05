import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { presentImport, presentRow, updateImportPreview } from '@/lib/import-service';

async function owned(id, actorId) {
  const header = await pool.query('SELECT * FROM content_imports WHERE id = $1 AND uploaded_by = $2', [id, actorId]);
  if (!header.rows[0]) return null;
  const rows = await pool.query('SELECT * FROM content_import_rows WHERE import_id = $1 ORDER BY row_number', [id]);
  return { header: header.rows[0], rows: rows.rows };
}

export async function GET(req, { params }) {
  const staff = await requireSeoStaff(req);
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const found = await owned(id, staff.id);
  if (!found) return NextResponse.json({ success: false, error: 'Import not found.' }, { status: 404 });
  return NextResponse.json({ success: true, data: presentImport(found.header, found.rows.map(presentRow)) });
}

export async function PATCH(req, { params }) {
  const staff = await requireSeoStaff(req);
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const updated = await updateImportPreview({ importId: id, actorId: staff.id, rows: Array.isArray(body.rows) ? body.rows : [] });
  if (!updated) return NextResponse.json({ success: false, error: 'Import not found.' }, { status: 404 });
  await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'CONTENT_IMPORT_EDITED', targetType: 'CONTENT_IMPORT', targetId: id, req, metadata: { rows: body.rows?.length || 0 } });
  return NextResponse.json({ success: true, data: presentImport(updated.import, updated.rows) });
}

export async function DELETE(req, { params }) {
  const staff = await requireSeoStaff(req);
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const result = await pool.query(
    `DELETE FROM content_imports WHERE id = $1 AND uploaded_by = $2 AND imported_rows = 0 RETURNING id`,
    [id, staff.id]
  );
  if (!result.rows[0]) return NextResponse.json({ success: false, error: 'This import cannot be cancelled.' }, { status: 409 });
  await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'CONTENT_IMPORT_CANCELLED', targetType: 'CONTENT_IMPORT', targetId: id, req });
  return NextResponse.json({ success: true });
}
