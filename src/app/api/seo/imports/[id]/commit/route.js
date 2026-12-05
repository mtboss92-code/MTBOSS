import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import pool from '@/lib/db';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { publicationPaths } from '@/lib/content-import';
import { commitContentImport } from '@/lib/import-commit';
import { ensureBlogSchema } from '@/lib/blog-schema';

export async function POST(req, { params }) {
  const staff = await requireSeoStaff(req);
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const mode = body.mode === 'valid' ? 'valid' : 'selected';
  const header = await pool.query('SELECT import_type FROM content_imports WHERE id = $1 AND uploaded_by = $2', [id, staff.id]);
  const type = header.rows[0]?.import_type;
  if (!type) return NextResponse.json({ success: false, error: 'Import not found.' }, { status: 404 });
  const permission = type === 'blog' ? 'seo.blog.import' : 'seo.import';
  if (!staff.permissions.includes(permission)) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const client = await pool.connect();
  try {
    await ensureBlogSchema();
    const result = await commitContentImport(client, { importId: id, actorId: staff.id, mode, rowIds: Array.isArray(body.rowIds) ? body.rowIds : [] });
    const slugs = result.imported.map((item) => item.slug).filter(Boolean);
    for (const path of new Set(slugs.flatMap((slug) => publicationPaths(slug)))) revalidatePath(path);
    await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'CONTENT_IMPORT_COMMITTED', targetType: 'CONTENT_IMPORT', targetId: id, req, newValues: { imported: result.imported.length }, metadata: { importId: id } });
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    const status = error.status || 500;
    if (status === 500) console.error('Content import commit failed:', error);
    return NextResponse.json({ success: false, error: status === 500 ? 'The import could not be saved.' : error.message }, { status });
  } finally {
    client.release();
  }
}
