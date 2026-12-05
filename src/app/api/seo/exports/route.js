import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireSeoStaff } from '@/lib/seo-auth';
import { BLOG_COLUMNS, SEO_COLUMNS } from '@/lib/content-import';
import { writeWorkbook } from '@/lib/spreadsheet';
import { ensureBlogSchema } from '@/lib/blog-schema';

function sheet(name, columns, records) {
  return { name, rows: [columns, ...records.map((record) => columns.map((column) => record[column] ?? ''))] };
}

export async function GET(req) {
  const staff = await requireSeoStaff(req);
  const type = String(new URL(req.url).searchParams.get('type') || 'blog').toLowerCase();
  const entity = String(new URL(req.url).searchParams.get('entity') || '').toUpperCase();
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const canBlog = staff.permissions.includes('seo.export') || staff.permissions.includes('seo.blog.view');
  const canSeo = staff.permissions.includes('seo.export') || ['seo.page.view', 'seo.blog.view', 'seo.product.view', 'seo.service.view'].some((permission) => staff.permissions.includes(permission));
  if (type === 'blog' && !canBlog) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  if (type !== 'blog' && !canSeo) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  await ensureBlogSchema();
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
  const rows = allowed.length ? await pool.query('SELECT * FROM seo_records WHERE entity_type = ANY($1::text[]) ORDER BY updated_at DESC LIMIT 1000', [allowed]) : { rows: [] };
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
