import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireSeoStaff } from '@/lib/seo-auth';
import { seoPageVisibility, seoRecordVisibility } from '@/lib/seo-page-access';
import { BLOG_COLUMNS, SEO_COLUMNS } from '@/lib/content-import';
import { writeWorkbook } from '@/lib/spreadsheet';
import { ensureBlogSchema } from '@/lib/blog-schema';

function sheet(name, columns, records) {
  return { name, rows: [columns, ...records.map((record) => columns.map((column) => record[column] ?? ''))] };
}

function csvCell(value) {
  const text = String(value ?? '');
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function csvResponse(records, filename) {
  const csv = ['Title,URL', ...records.map((record) => `${csvCell(record.title)},${csvCell(record.url)}`)].join('\r\n');
  return new NextResponse(`\uFEFF${csv}`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'private, no-store',
    },
  });
}

function dateFilter(searchParams, alias = '') {
  const fromDate = String(searchParams.get('fromDate') || '').trim();
  const toDate = String(searchParams.get('toDate') || '').trim();
  const valid = (value) => !value || /^\d{4}-\d{2}-\d{2}$/.test(value);
  if (!valid(fromDate) || !valid(toDate)) return { error: 'Dates must use YYYY-MM-DD format.' };
  if (fromDate && toDate && fromDate > toDate) return { error: 'From date cannot be later than To date.' };
  const column = alias ? `${alias}.created_at` : 'created_at';
  const values = [];
  const clauses = [];
  if (fromDate) { values.push(fromDate); clauses.push(`${column} >= $${values.length}::date`); }
  if (toDate) { values.push(toDate); clauses.push(`${column} < ($${values.length}::date + INTERVAL '1 day')`); }
  return { clauses, values };
}

export async function GET(req) {
  const staff = await requireSeoStaff(req);
  const searchParams = new URL(req.url).searchParams;
  const type = String(searchParams.get('type') || 'blog').toLowerCase();
  const entity = String(searchParams.get('entity') || '').toUpperCase();
  const format = String(searchParams.get('format') || 'xlsx').toLowerCase();
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const canBlog = staff.permissions.includes('seo.export') || staff.permissions.includes('seo.blog.view');
  const canSeo = staff.permissions.includes('seo.export') || ['seo.page.view', 'seo.blog.view', 'seo.product.view', 'seo.service.view'].some((permission) => staff.permissions.includes(permission));
  if (type === 'blog' && !canBlog) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  if (type !== 'blog' && !canSeo) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  await ensureBlogSchema();
  if (format === 'csv') {
    const range = dateFilter(searchParams, type === 'blog' ? 'b' : 'p');
    if (range.error) return NextResponse.json({ success: false, error: range.error }, { status: 400 });
    const origin = String(process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || 'https://www.mtboss.in').replace(/\/+$/, '');
    const whereDates = range.clauses.length ? ` AND ${range.clauses.join(' AND ')}` : '';
    if (type === 'blog') {
      const result = await pool.query(
        `SELECT b.title, b.slug, b.canonical_url FROM blogs b WHERE 1=1${whereDates} ORDER BY b.created_at DESC, b.id DESC`,
        range.values,
      );
      const records = result.rows.map((row) => ({
        title: row.title,
        url: row.canonical_url || `${origin}/blog/${row.slug}`,
      }));
      return csvResponse(records, 'mtboss-blogs.csv');
    }
    if (!staff.permissions.includes('seo.page.view')) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    const scope = seoPageVisibility(staff, range.values, searchParams.get('createdBy'));
    const result = await pool.query(
      `SELECT p.title, p.slug, p.canonical_url, p.external_id FROM seo_landing_pages p WHERE ${scope}${whereDates} ORDER BY p.created_at DESC, p.id DESC`,
      range.values,
    );
    const records = result.rows.map((row) => {
      const publicPath = String(row.external_id || '').startsWith('hardcoded:/')
        ? String(row.external_id).slice('hardcoded:'.length)
        : `/${row.slug}`;
      return { title: row.title, url: row.canonical_url || `${origin}${publicPath}` };
    });
    return csvResponse(records, 'mtboss-seo-pages.csv');
  }
  if (type === 'blog') {
    const blogs = await pool.query('SELECT * FROM blogs ORDER BY updated_at DESC LIMIT 500');
    const records = blogs.rows.map((blog) => ({
      externalId: blog.external_id || '', slug: blog.slug, title: blog.title, subtitle: blog.subtitle || '', excerpt: blog.excerpt || '',
      category: blog.category || '', author: blog.author_name || '', publishDate: blog.publish_date ? new Date(blog.publish_date).toISOString().slice(0, 10) : '',
      readTime: blog.read_time || '', featuredImageUrl: blog.cover_image || '', featuredImageAlt: blog.featured_image_alt || '',
      content: blog.render_source === 'blocks' ? '' : blog.content || '', introduction: blog.introduction || '',
      reviewedByDepartment: blog.reviewer_department || '', reviewedByName: blog.reviewer_name || '', reviewedByHospital: blog.reviewer_hospital || '',
      reviewedByAddress: blog.reviewer_address || '', reviewedByPhone: blog.reviewer_phone || '', reviewedByWebsite: blog.reviewer_website || '',
      sectionsJson: JSON.stringify(blog.sections_json || []), tags: (blog.tags || []).join(', '), focusKeyword: blog.focus_keyword || '',
      secondaryKeywords: blog.secondary_keywords || '', metaTitle: blog.meta_title || '', metaDescription: blog.meta_description || '',
      canonicalUrl: blog.canonical_url || '', ogTitle: blog.og_title || '', ogDescription: blog.og_description || '', ogImageUrl: blog.og_image_url || '',
      robotsIndex: blog.robots_index !== false, robotsFollow: blog.robots_follow !== false, schemaType: blog.schema_type || 'BlogPosting', status: blog.status,
    }));
    const body = Buffer.from(writeWorkbook([sheet('Blogs', BLOG_COLUMNS, records)]));
    return new NextResponse(body, { headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': 'attachment; filename="mtboss-blogs.xlsx"' } });
  }
  const allowed = ['PAGE', 'BLOG', 'PRODUCT', 'SERVICE'].filter((item) => !entity || item === entity).filter((item) => {
    const permission = { PAGE: 'seo.page.view', BLOG: 'seo.blog.view', PRODUCT: 'seo.product.view', SERVICE: 'seo.service.view' }[item];
    return staff.permissions.includes('seo.export') || staff.permissions.includes(permission);
  });
  const params = [allowed];
  const scope = seoRecordVisibility(staff, params);
  const rows = allowed.length ? await pool.query(
    `SELECT r.* FROM seo_records r WHERE r.entity_type = ANY($1::text[]) AND ${scope} ORDER BY r.updated_at DESC LIMIT 1000`, params
  ) : { rows: [] };
  const records = rows.rows.map((row) => {
    const fields = row.live_fields || {};
    return {
      entityType: row.entity_type, entityId: row.entity_id, entitySlug: fields.slug || '', pagePath: row.page_path || '', pageName: fields.label || '',
      focusKeyword: fields.focusKeyword || '', secondaryKeywords: Array.isArray(fields.secondaryKeywords) ? fields.secondaryKeywords.join(', ') : fields.secondaryKeywords || '',
      metaTitle: fields.seoTitle || '', metaDescription: fields.metaDescription || '', canonicalUrl: fields.canonicalUrl || '',
      ogTitle: fields.openGraphTitle || '', ogDescription: fields.openGraphDescription || '', ogImageUrl: fields.openGraphImage || '',
      robotsIndex: fields.robotsIndex !== false, robotsFollow: fields.robotsFollow !== false, schemaType: typeof fields.schema === 'string' ? fields.schema : JSON.stringify(fields.schema || ''),
      structuredDataJson: typeof fields.schema === 'string' ? fields.schema : JSON.stringify(fields.schema || ''), status: row.published_at ? 'PUBLISHED' : 'DRAFT',
    };
  });
  const body = Buffer.from(writeWorkbook([sheet('SEO', SEO_COLUMNS, records)]));
  return new NextResponse(body, { headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': 'attachment; filename="mtboss-seo.xlsx"' } });
}
