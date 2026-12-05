import { NextResponse } from 'next/server';
import { requireSeoStaff } from '@/lib/seo-auth';
import {
  SEO_PAGE_SAMPLE_DOCX_FILENAME,
  SEO_PAGE_SAMPLE_TXT_FILENAME,
  SEO_PAGE_TEMPLATE_FILENAME,
  createSeoPageDocxTemplate,
  createSeoPageSampleTxt,
} from '@/lib/seo-page-template-documents';

export async function GET(req) {
  const staff = await requireSeoStaff(req);
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const can = ['seo.page.view', 'seo.page.import', 'seo.page.create', 'seo.export'].some((permission) => staff.permissions.includes(permission));
  if (!can) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });

  const format = new URL(req.url).searchParams.get('format') || 'docx';
  if (format === 'txt' || format === 'sample-txt') {
    const body = createSeoPageSampleTxt();
    return new NextResponse(body, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Disposition': `attachment; filename="${SEO_PAGE_SAMPLE_TXT_FILENAME}"`,
      },
    });
  }
  const sample = format === 'sample-docx';
  const bytes = await createSeoPageDocxTemplate({ sample });
  return new NextResponse(bytes, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="${sample ? SEO_PAGE_SAMPLE_DOCX_FILENAME : SEO_PAGE_TEMPLATE_FILENAME}"`,
    },
  });
}
