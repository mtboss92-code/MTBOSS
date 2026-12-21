import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import pool from '@/lib/db';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { submitSeoPage } from '@/lib/seo-landing-page';
import { canViewAllSeoPages } from '@/lib/seo-policy';

export async function POST(req, { params }) {
  const staff = await requireSeoStaff(req, 'seo.page.submit');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await submitSeoPage(client, id, staff, canViewAllSeoPages(staff));
    await client.query('COMMIT');
    await seoAudit({
      actorType: 'SEO_STAFF', actorId: staff.id, action: 'SEO_PAGE_PUBLISHED',
      targetType: 'SEO_LANDING_PAGE', targetId: String(id), req,
      newValues: result,
    });
    if (result.slug) {
      revalidatePath('/landing');
      revalidatePath(`/${result.slug}`);
      revalidatePath('/sitemap.xml');
    }
    return NextResponse.json({ success: true, data: result, warnings: result.warnings || [] });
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
