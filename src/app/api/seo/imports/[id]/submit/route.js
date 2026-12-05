import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { submitContentImport } from '@/lib/import-commit';

export async function POST(req, { params }) {
  const staff = await requireSeoStaff(req);
  if (!staff?.permissions?.includes('seo.blog.submit') && !staff?.permissions?.includes('seo.submit')) {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  }
  const { id } = await params;
  const client = await pool.connect();
  try {
    const result = await submitContentImport(client, { importId: id, actorId: staff.id });
    await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'CONTENT_IMPORT_SUBMITTED', targetType: 'CONTENT_IMPORT', targetId: id, req, newValues: result, metadata: { importId: id } });
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    const status = error.status || 500;
    if (status === 500) console.error('Content import submit failed:', error);
    return NextResponse.json({ success: false, error: status === 500 ? 'The import could not be submitted.' : error.message }, { status });
  } finally {
    client.release();
  }
}
