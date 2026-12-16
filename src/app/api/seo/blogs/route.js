import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { validateBlogDraftRecord } from '@/lib/content-import';
import { insertBlogDraft } from '@/lib/blog-records';
import { ensureBlogSchema } from '@/lib/blog-schema';

export async function GET(req) {
  const staff = await requireSeoStaff(req, 'seo.blog.view');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  await ensureBlogSchema();
  const url = new URL(req.url);
  const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit')) || 20));
  const params = [];
  const where = [];
  const status = String(url.searchParams.get('status') || '').toUpperCase();
  const search = String(url.searchParams.get('search') || '').trim().toLowerCase();
  const category = String(url.searchParams.get('category') || '').trim().toLowerCase();
  const author = String(url.searchParams.get('author') || '').trim().toLowerCase();
  if (status) { params.push(status); where.push(`status = $${params.length}`); }
  else { where.push(`status <> 'ARCHIVED'`); }
  if (category) { params.push(category); where.push(`LOWER(COALESCE(category, '')) = $${params.length}`); }
  if (author) { params.push(`%${author}%`); where.push(`LOWER(COALESCE(author_name, '')) LIKE $${params.length}`); }
  if (search) {
    params.push(`%${search}%`);
    where.push(`(LOWER(title) LIKE $${params.length} OR LOWER(slug) LIKE $${params.length} OR LOWER(COALESCE(category, '')) LIKE $${params.length} OR LOWER(COALESCE(author_name, '')) LIKE $${params.length})`);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const count = await pool.query(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE status = 'DRAFT')::int AS drafts, COUNT(*) FILTER (WHERE status = 'PENDING_APPROVAL')::int AS pending, COUNT(*) FILTER (WHERE status = 'PUBLISHED')::int AS published, COUNT(*) FILTER (WHERE status = 'VALIDATION_FAILED')::int AS failed FROM blogs WHERE status <> 'ARCHIVED'`);
  const total = (await pool.query(`SELECT COUNT(*)::int AS total FROM blogs ${whereSql}`, params)).rows[0]?.total || 0;
  params.push(limit, (page - 1) * limit);
  const result = await pool.query(
      `SELECT id, external_id, slug, title, excerpt, category, author_name, status, publish_date, read_time,
            cover_image, featured_image_alt, focus_keyword, meta_title, updated_at, created_at, rejection_comment
       FROM blogs ${whereSql}
      ORDER BY updated_at DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  return NextResponse.json({ success: true, data: result.rows, counts: count.rows[0], pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) } });
}

export async function POST(req) {
  const staff = await requireSeoStaff(req, 'seo.blog.create');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  await ensureBlogSchema();
  const requestId = globalThis.crypto.randomUUID();
  const body = await req.json().catch(() => ({}));
  const existing = await pool.query(`SELECT id, slug, LOWER(title) AS title_key, status FROM blogs WHERE status <> 'ARCHIVED'`);
  const validated = validateBlogDraftRecord(body, { existingBySlug: new Map(existing.rows.map((row) => [row.slug, row])), defaultAuthor: staff.full_name, fallbackSlug: `draft-${staff.id}-${Date.now()}` });
  if (validated.errors.length) {
    const duplicate = Boolean(validated.fieldErrors.slug?.includes('different slug'));
    return NextResponse.json({ success: false, code: duplicate ? 'DUPLICATE_SLUG' : 'VALIDATION_ERROR', message: duplicate ? 'This blog URL is already in use.' : 'Please correct the highlighted fields.', fieldErrors: validated.fieldErrors, errors: validated.errors, warnings: validated.warnings, requestId }, { status: duplicate ? 409 : 400 });
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const saved = await insertBlogDraft(client, validated.data, staff.id, null);
    await client.query('COMMIT');
    await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'BLOG_DRAFT_CREATED', targetType: 'BLOG', targetId: saved.id, req, newValues: { slug: saved.slug } });
    return NextResponse.json({ success: true, message: 'Blog draft saved successfully', data: { ...validated.data, ...saved }, warnings: validated.warnings, requestId }, { status: 201 });
  } catch (error) {
    await client.query('ROLLBACK');
    if (error.code === '23505') return NextResponse.json({ success: false, code: 'DUPLICATE_SLUG', message: 'This blog URL is already in use.', fieldErrors: { slug: 'Choose a different slug.' }, requestId }, { status: 409 });
    console.error('Create blog draft failed:', { requestId, error });
    return NextResponse.json({ success: false, code: 'INTERNAL_ERROR', message: 'The draft could not be saved.', requestId }, { status: 500 });
  } finally { client.release(); }
}
