import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import pool from '@/lib/db';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { validateBlogRecord } from '@/lib/content-import';
import { blogToEditor, publishBlog } from '@/lib/blog-records';

export async function POST(req, { params }) {
  const staff = await requireSeoStaff(req, 'seo.blog.submit');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const blog = await pool.query('SELECT * FROM blogs WHERE id = $1', [id]);
  if (!blog.rows[0]) return NextResponse.json({ success: false, error: 'Blog not found.' }, { status: 404 });
  const pendingVersion = await pool.query(`SELECT snapshot_json FROM blog_versions WHERE blog_id = $1 AND status IN ('DRAFT', 'CHANGES_REQUESTED', 'APPROVED') ORDER BY version_number DESC LIMIT 1`, [id]);
  const editor = pendingVersion.rows[0]?.snapshot_json || blogToEditor(blog.rows[0]);
  const validated = validateBlogRecord(editor);
  const placeholders = [...new Set(JSON.stringify(editor).match(/\[(?:firm name|phone number|address|client name|service name|image url|enter[^\]]*)\]/gi) || [])];
  if (validated.errors.length || placeholders.length) {
    return NextResponse.json({ success: false, code: 'VALIDATION_ERROR', message: 'Complete the required fields before submitting.', errors: validated.errors, fieldErrors: { ...(validated.errors.some((item) => item.includes('Title')) ? { title: 'Title is required.' } : {}), ...(validated.errors.some((item) => item.includes('Slug')) ? { slug: 'A valid unique slug is required.' } : {}), ...(placeholders.length ? { content: `Resolve placeholders: ${placeholders.join(', ')}` } : {}) }, warnings: validated.warnings }, { status: 400 });
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const published = await publishBlog(client, id, staff.id);
    await client.query('COMMIT');
    await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'BLOG_PUBLISHED', targetType: 'BLOG', targetId: id, req, newValues: { slug: published.slug } });
    revalidatePath('/blog');
    if (published.slug) revalidatePath(`/blog/${published.slug}`);
    revalidatePath('/sitemap.xml');
    return NextResponse.json({ success: true, status: 'PUBLISHED', data: { id: published.id, slug: published.slug } });
  } catch (error) {
    await client.query('ROLLBACK');
    return NextResponse.json({ success: false, error: error.message || 'Could not publish.' }, { status: error.status || 500 });
  } finally { client.release(); }
}
