import { NextResponse } from 'next/server';
import { getSitemapEntries, renderSitemapXml } from '@/lib/sitemap-xml';

export const dynamic = 'force-dynamic';

export async function GET() {
  const entries = await getSitemapEntries();
  const xml = renderSitemapXml(entries);
  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': entries.length > 0 ? 'public, max-age=0, must-revalidate' : 'no-store',
    },
  });
}
