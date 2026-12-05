import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import pool from '@/lib/db';
import { requireAdmin } from '@/lib/agent-auth';
import { seoAudit } from '@/lib/seo-auth';
import { publicationPaths } from '@/lib/content-import';
import { reviewBlog } from '@/lib/blog-records';

export async function PATCH(req, { params }) {
  const admin = requireAdmin(req);
  if (!admin) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const action = String(body.action || '').toUpperCase();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await reviewBlog(client, id, action, admin, body);
    await client.query('COMMIT');
    for (const path of publicationPaths(result.slug)) revalidatePath(path);
    await seoAudit({
      actorType: 'ADMIN', actorId: admin.id, action: `BLOG_${action}`, targetType: 'BLOG', targetId: id, req,
      newValues: result, metadata: { comment: body.comment || null, importId: body.importId || null },
    });
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch { /* already rolled back */ }
    const status = error.status || 500;
    if (status === 500) console.error('Blog review failed:', error);
    return NextResponse.json({ success: false, error: status === 500 ? 'The review could not be completed.' : error.message }, { status });
  } finally { client.release(); }
}
