import { NextResponse } from 'next/server';
import { requireSeoStaff } from '@/lib/seo-auth';
import { templateCsv, templateJson, templateModel, templateSheets } from '@/lib/content-import';
import { writeWorkbook } from '@/lib/spreadsheet';
import { BLOG_PDF_GUIDE_FILENAME, BLOG_TEMPLATE_FILENAME, createBlogDocxTemplate, createBlogPdfGuide } from '@/lib/blog-template-documents';

const TYPES = new Set(['blog', 'seo', 'keyword', 'redirect']);

function allowed(staff, type) {
  if (!staff) return false;
  if (staff.permissions.includes('seo.export') || staff.permissions.includes('seo.import') || staff.permissions.includes('seo.blog.import')) return true;
  if (type === 'blog') return staff.permissions.includes('seo.blog.view');
  if (type === 'keyword') return staff.permissions.includes('seo.keyword.view');
  if (type === 'redirect') return staff.permissions.includes('seo.redirect.view');
  return ['seo.page.view', 'seo.blog.view', 'seo.product.view', 'seo.service.view'].some((permission) => staff.permissions.includes(permission));
}

export async function GET(req) {
  const type = String(new URL(req.url).searchParams.get('type') || 'blog').toLowerCase();
  const format = String(new URL(req.url).searchParams.get('format') || 'xlsx').toLowerCase();
  if (!TYPES.has(type)) return NextResponse.json({ success: false, error: 'Unknown template type.' }, { status: 400 });
  const staff = await requireSeoStaff(req);
  if (!allowed(staff, type)) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const model = templateModel(type);
  if (type === 'blog' && format === 'docx') {
    return new NextResponse(await createBlogDocxTemplate(), { headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'Content-Disposition': `attachment; filename="${BLOG_TEMPLATE_FILENAME}"`, 'Cache-Control': 'private, max-age=300' } });
  }
  if (type === 'blog' && format === 'pdf') {
    return new NextResponse(await createBlogPdfGuide(), { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${BLOG_PDF_GUIDE_FILENAME}"`, 'Cache-Control': 'private, max-age=300' } });
  }
  if (format === 'csv') {
    return new NextResponse(templateCsv(type), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${model.filename}.csv"` } });
  }
  if (format === 'json') {
    return new NextResponse(templateJson(type), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': `attachment; filename="${model.filename}.json"` } });
  }
  if (format !== 'xlsx') return NextResponse.json({ success: false, error: type === 'blog' ? 'Format must be docx, pdf, xlsx, csv, or json.' : 'Format must be xlsx, csv, or json.' }, { status: 400 });
  const body = Buffer.from(writeWorkbook(templateSheets(type)));
  return new NextResponse(body, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${model.filename}.xlsx"`,
    },
  });
}
