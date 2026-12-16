import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import pool from '@/lib/db';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { validateBlogDraftRecord } from '@/lib/content-import';
import { blogToEditor, saveBlogVersion, updateBlogDraft } from '@/lib/blog-records';
import { ensureBlogSchema } from '@/lib/blog-schema';

export async function GET(req, { params }) {
  const staff = await requireSeoStaff(req, 'seo.blog.view');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  await ensureBlogSchema();
  const { id } = await params;
  const result = await pool.query('SELECT * FROM blogs WHERE id = $1', [id]);
  if (!result.rows[0]) return NextResponse.json({ success: false, error: 'Blog not found.' }, { status: 404 });
  const version = await pool.query(
    `SELECT id, status, snapshot_json, change_comment, created_at FROM blog_versions
      WHERE blog_id = $1 AND status IN ('DRAFT', 'PENDING_APPROVAL', 'CHANGES_REQUESTED', 'APPROVED')
      ORDER BY version_number DESC LIMIT 1`,
    [id]
  );
  return NextResponse.json({ success: true, data: blogToEditor(result.rows[0]), version: version.rows[0] || null });
}

export async function PUT(req, { params }) {
  const staff = await requireSeoStaff(req, 'seo.blog.edit');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  await ensureBlogSchema();
  const requestId = globalThis.crypto.randomUUID();
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const current = await pool.query('SELECT id, slug, status FROM blogs WHERE id = $1', [id]);
  if (!current.rows[0]) return NextResponse.json({ success: false, error: 'Blog not found.' }, { status: 404 });
  const existing = await pool.query('SELECT id, slug, LOWER(title) AS title_key, status FROM blogs WHERE id <> $1', [id]);
  const validated = validateBlogDraftRecord(body, { existingBySlug: new Map(existing.rows.map((row) => [row.slug, row])), currentId: id, defaultAuthor: staff.full_name, fallbackSlug: `draft-${staff.id}-${id}` });
  if (validated.errors.length) {
    const duplicate = Boolean(validated.fieldErrors.slug?.includes('different slug'));
    return NextResponse.json({ success: false, code: duplicate ? 'DUPLICATE_SLUG' : 'VALIDATION_ERROR', message: duplicate ? 'This blog URL is already in use.' : 'Please correct the highlighted fields.', fieldErrors: validated.fieldErrors, errors: validated.errors, warnings: validated.warnings, requestId }, { status: duplicate ? 409 : 400 });
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const saved = current.rows[0].status === 'PUBLISHED' || current.rows[0].status === 'SCHEDULED'
      ? await saveBlogVersion(client, id, { ...validated.data, id }, staff.id, null)
      : await updateBlogDraft(client, id, validated.data, staff.id);
    await client.query('COMMIT');
    await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'BLOG_DRAFT_UPDATED', targetType: 'BLOG', targetId: id, req, oldValues: { slug: current.rows[0].slug, status: current.rows[0].status }, newValues: { slug: validated.data.slug, kind: saved.kind } });
    return NextResponse.json({ success: true, message: 'Blog draft saved successfully', data: { ...validated.data, ...saved }, warnings: validated.warnings, requestId });
  } catch (error) {
    await client.query('ROLLBACK');
    if (error.code === '23505') return NextResponse.json({ success: false, code: 'DUPLICATE_SLUG', message: 'This blog URL is already in use.', fieldErrors: { slug: 'Choose a different slug.' }, requestId }, { status: 409 });
    console.error('Update blog draft failed:', { requestId, error });
    return NextResponse.json({ success: false, code: 'INTERNAL_ERROR', message: 'The draft could not be saved.', requestId }, { status: 500 });
  } finally { client.release(); }
}

export async function DELETE(req, { params }) {
  const staff = await requireSeoStaff(req, 'seo.blog.edit');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  await ensureBlogSchema();
  const { id } = await params;
  const client = await pool.connect();
  let deletedRow;
  let mode = 'deleted';
  try {
    await client.query('BEGIN');
    const current = await client.query('SELECT id, slug, status FROM blogs WHERE id = $1 FOR UPDATE', [id]);
    if (!current.rows[0]) {
      await client.query('ROLLBACK');
      return NextResponse.json({ success: false, error: 'Blog not found.' }, { status: 404 });
    }
    deletedRow = current.rows[0];
    await client.query(`DELETE FROM seo_records WHERE entity_type = 'BLOG' AND entity_id = $1`, [String(id)]);
    try {
      await client.query('SAVEPOINT blog_hard_delete');
      await client.query('DELETE FROM blogs WHERE id = $1', [id]);
      await client.query('RELEASE SAVEPOINT blog_hard_delete');
    } catch (deleteError) {
      if (deleteError?.code !== '23503') throw deleteError;
      await client.query('ROLLBACK TO SAVEPOINT blog_hard_delete');
      mode = 'archived';
      await client.query(
        `UPDATE blogs
            SET status = 'ARCHIVED',
                is_published = FALSE,
                slug = LEFT(slug || '-deleted-' || id::text, 250),
                updated_at = NOW()
          WHERE id = $1`,
        [id]
      );
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    return NextResponse.json({ success: false, error: error.message || 'Could not delete blog.' }, { status: error.status || 500 });
  } finally {
    client.release();
  }
  await seoAudit({
    actorType: 'SEO_STAFF',
    actorId: staff.id,
    action: mode === 'deleted' ? 'BLOG_DELETED' : 'BLOG_ARCHIVED',
    targetType: 'BLOG',
    targetId: id,
    req,
    oldValues: { slug: deletedRow.slug, status: deletedRow.status },
    newValues: { mode },
  });
  revalidatePath('/blog');
  if (deletedRow.slug) revalidatePath(`/blog/${deletedRow.slug}`);
  revalidatePath('/sitemap.xml');
  return NextResponse.json({ success: true });
}
