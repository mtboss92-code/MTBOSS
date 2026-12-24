import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { insertSeoPageDraft, listSeoPages } from '@/lib/seo-landing-page';
import { canViewAllSeoPages, ownsSeoPage } from '@/lib/seo-policy';

export async function GET(req) {
  try {
    const staff = await requireSeoStaff(req, 'seo.page.view');
    if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    const { searchParams } = new URL(req.url);
    const result = await listSeoPages(pool, staff, {
      search: searchParams.get('search') || '',
      status: searchParams.get('status') || '',
      createdBy: searchParams.get('createdBy') || '',
      page: searchParams.get('page'),
      limit: searchParams.get('limit'),
      sort: searchParams.get('sort') || 'updated_at',
      order: searchParams.get('order') || 'desc',
    });
    const rows = result.rows.map((row) => ({
      ...row,
      isOwner: ownsSeoPage(staff, row.created_by_staff),
      canManage: ownsSeoPage(staff, row.created_by_staff) || canViewAllSeoPages(staff),
    }));
    return NextResponse.json({
      success: true,
      data: rows,
      rows,
      canViewAll: result.canViewAll,
      pagination: result.pagination,
      counts: result.counts,
      creators: result.creators,
      hardcodedSummary: result.hardcodedSummary,
    }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    if (error.status === 400) return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    console.error('List SEO pages error:', error);
    const schemaMissing = ['42P01', '42703'].includes(error?.code);
    return NextResponse.json({
      success: false,
      code: schemaMissing ? 'SEO_SCHEMA_MISSING' : 'SEO_PAGES_LIST_FAILED',
      error: schemaMissing ? 'SEO database schema is not ready. Redeploy to apply migrations.' : 'Could not list SEO pages.',
    }, { status: schemaMissing ? 503 : 500 });
  }
}

export async function POST(req) {
  let client;
  try {
    const staff = await requireSeoStaff(req, 'seo.page.create');
    if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    const body = await req.json();
    client = await pool.connect();
    await client.query('BEGIN');
    const created = await insertSeoPageDraft(client, body, staff.id);
    await client.query('COMMIT');
    await seoAudit({
      actorType: 'SEO_STAFF', actorId: staff.id, action: 'SEO_PAGE_CREATED',
      targetType: 'SEO_LANDING_PAGE', targetId: String(created.id), req,
      newValues: { slug: created.slug, status: created.status },
    });
    return NextResponse.json({ success: true, data: created });
  } catch (error) {
    if (client) await client.query('ROLLBACK');
    const status = error.code === '23505' ? 409 : (error.status || 500);
    return NextResponse.json({
      success: false,
      error: error.code === '23505' ? 'Slug already exists.' : (error.message || 'Could not create the SEO page.'),
      errors: error.errors || [],
    }, { status });
  } finally {
    client?.release();
  }
}
