import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { insertSeoPageDraft, listSeoPages } from '@/lib/seo-landing-page';

export async function GET(req) {
  const staff = await requireSeoStaff(req, 'seo.page.view');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const { searchParams } = new URL(req.url);
  try {
    const result = await listSeoPages(pool, {
      search: searchParams.get('search') || '',
      status: searchParams.get('status') || '',
      page: searchParams.get('page'),
      limit: searchParams.get('limit'),
      sort: searchParams.get('sort') || 'updated_at',
      order: searchParams.get('order') || 'desc',
    });
    return NextResponse.json({
      success: true,
      data: result.rows,
      rows: result.rows,
      pagination: result.pagination,
      counts: result.counts,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message || 'Could not list SEO pages.' }, { status: 500 });
  }
}

export async function POST(req) {
  const staff = await requireSeoStaff(req, 'seo.page.create');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const body = await req.json();
  const client = await pool.connect();
  try {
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
    await client.query('ROLLBACK');
    const status = error.code === '23505' ? 409 : (error.status || 500);
    return NextResponse.json({
      success: false,
      error: error.code === '23505' ? 'Slug already exists.' : (error.message || 'Could not create the SEO page.'),
      errors: error.errors || [],
    }, { status });
  } finally {
    client.release();
  }
}
