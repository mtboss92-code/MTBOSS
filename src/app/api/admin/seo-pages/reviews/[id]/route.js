import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireAdmin } from '@/lib/agent-auth';
import { seoAudit } from '@/lib/seo-auth';
import { reviewSeoPage, seoPagePublicationPaths } from '@/lib/seo-landing-page';

export async function PATCH(req, { params }) {
  const admin = await requireAdmin(req);
  if (!admin) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const body = await req.json();
  const action = String(body.action || '').toUpperCase();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await reviewSeoPage(client, id, action, admin, body);
    await client.query('COMMIT');
    for (const pathName of seoPagePublicationPaths(result.slug)) revalidatePath(pathName);
    await seoAudit({
      actorType: 'ADMIN', actorId: admin.id, action: result.auditAction || `SEO_PAGE_${action}`,
      targetType: 'SEO_LANDING_PAGE', targetId: String(id), req,
      newValues: result, oldValues: { comment: body.comment || null },
    });
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    await client.query('ROLLBACK');
    return NextResponse.json({
      success: false,
      error: error.message,
      errors: error.errors || [],
    }, { status: error.status || 500 });
  } finally {
    client.release();
  }
}
