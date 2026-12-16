import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { getSitemapEntries, renderSitemapXml } from '@/lib/sitemap-xml';

export async function GET(req) {
  const staff = await requireSeoStaff(req, 'seo.sitemap.view');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const entries = await getSitemapEntries();
  const xml = renderSitemapXml(entries);
  return NextResponse.json({ success: true, urls: entries.length, xml });
}

export async function POST(req) {
  const staff = await requireSeoStaff(req, 'seo.sitemap.regenerate');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const entries = await getSitemapEntries();
  const xml = renderSitemapXml(entries);
  revalidatePath('/sitemap.xml');
  await seoAudit({
    actorType: 'SEO_STAFF',
    actorId: staff.id,
    action: 'SITEMAP_REGENERATED',
    targetType: 'SITEMAP',
    targetId: '/sitemap.xml',
    req,
    newValues: { urls: entries.length },
  });
  return NextResponse.json({ success: true, urls: entries.length, xml });
}
