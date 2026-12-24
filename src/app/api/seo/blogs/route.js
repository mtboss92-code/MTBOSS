import { listManagedBlogs } from '@/lib/blog-list';
import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { validateBlogDraftRecord } from '@/lib/content-import';
import { insertBlogDraft } from '@/lib/blog-records';
import { ensureBlogSchema } from '@/lib/blog-schema';

export async function GET(req) {
  const staff = await requireSeoStaff(req, 'seo.blog.view');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  try {
    await ensureBlogSchema();
    const result = await listManagedBlogs(pool, new URL(req.url).searchParams);
    return NextResponse.json({ success: true, ...result }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.status === 400 ? error.message : 'Could not load blogs.' }, { status: error.status === 400 ? 400 : 500 });
  }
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
