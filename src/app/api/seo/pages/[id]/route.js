import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import pool from '@/lib/db';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { getSeoPageById, softDeleteSeoPage, updateSeoPageDraft } from '@/lib/seo-landing-page';
import { canViewAllSeoPages, ownsSeoPage } from '@/lib/seo-policy';

export async function GET(req, { params }) {
  const staff = await requireSeoStaff(req, 'seo.page.view');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const page = await getSeoPageById(pool, id, staff, true);
  if (!page) return NextResponse.json({ success: false, error: 'SEO page not found.' }, { status: 404 });
  let relatedServices = [];
  if (page.relatedServiceIds?.length) {
    try {
      const result = await pool.query(
        `SELECT id, slug, title, description, image FROM primary_services WHERE id = ANY($1::int[]) ORDER BY COALESCE(sort_order, 0) ASC, id ASC`,
        [page.relatedServiceIds]
      );
      relatedServices = result.rows;
    } catch { relatedServices = []; }
  }
  return NextResponse.json({
    success: true, data: { ...page, relatedServices },
    canEdit: (ownsSeoPage(staff, page.createdByStaff) || canViewAllSeoPages(staff)) && staff.permissions.includes('seo.page.edit'),
  }, { headers: { 'Cache-Control': 'private, no-store' } });
}

export async function PUT(req, { params }) {
  const staff = await requireSeoStaff(req, 'seo.page.edit');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const target = await getSeoPageById(pool, id, staff, true);
  if (!target || (!ownsSeoPage(staff, target.createdByStaff) && !canViewAllSeoPages(staff))) return NextResponse.json({ success: false, error: 'Page not found or you cannot manage it.' }, { status: 404 });
  const body = await req.json();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const updated = await updateSeoPageDraft(client, id, body, staff.id, canViewAllSeoPages(staff));
    await client.query('COMMIT');
    await seoAudit({
      actorType: 'SEO_STAFF', actorId: staff.id, action: 'SEO_PAGE_UPDATED',
      targetType: 'SEO_LANDING_PAGE', targetId: String(id), req,
      newValues: { slug: updated.slug, status: updated.status },
    });
    if (updated?.slug) revalidatePath(`/${updated.slug}`);
    revalidatePath('/sitemap.xml');
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    await client.query('ROLLBACK');
    const status = error.code === '23505' ? 409 : (error.status || 500);
    return NextResponse.json({
      success: false,
      error: error.code === '23505' ? 'Slug already exists.' : (error.message || 'Could not update the SEO page.'),
      errors: error.errors || [],
    }, { status });
  } finally {
    client.release();
  }
}

export async function DELETE(req, { params }) {
  const staff = await requireSeoStaff(req, 'seo.page.delete');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const target = await getSeoPageById(pool, id, staff, true);
  if (!target || (!ownsSeoPage(staff, target.createdByStaff) && !canViewAllSeoPages(staff))) return NextResponse.json({ success: false, error: 'Page not found or you cannot manage it.' }, { status: 404 });
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const deleted = await softDeleteSeoPage(client, id, staff.id, canViewAllSeoPages(staff));
    await client.query('COMMIT');
    await seoAudit({
      actorType: 'SEO_STAFF', actorId: staff.id, action: 'SEO_PAGE_ARCHIVED',
      targetType: 'SEO_LANDING_PAGE', targetId: String(id), req,
      newValues: deleted,
    });
    if (deleted?.slug) {
      revalidatePath(`/${deleted.slug}`);
      revalidatePath('/sitemap.xml');
    }
    return NextResponse.json({ success: true, data: deleted });
  } catch (error) {
    await client.query('ROLLBACK');
    return NextResponse.json({ success: false, error: error.message }, { status: error.status || 500 });
  } finally {
    client.release();
  }
}
