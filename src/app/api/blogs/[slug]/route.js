import pool from '@/lib/db';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireRole, unauthorized } from '@/lib/auth';
import { publicationPaths } from '@/lib/content-import';
import { PUBLIC_BLOG_WHERE } from '@/lib/blogs-public';
import { ensureBlogSchema } from '@/lib/blog-schema';

export async function GET(req, { params }) {
  try {
    await ensureBlogSchema();
    const { slug } = await params;
    const admin = requireRole(req, 'admin');
    const result = await pool.query(
      admin ? 'SELECT * FROM blogs WHERE slug = $1 LIMIT 1' : `SELECT * FROM blogs WHERE slug = $1 AND ${PUBLIC_BLOG_WHERE} LIMIT 1`,
      [slug]
    );
    if (!result.rows[0]) return NextResponse.json({ success: false, error: 'Blog not found' }, { status: 404 });
    if (!admin && result.rows[0].status === 'PUBLISHED') {
      pool.query('UPDATE blogs SET views_count = views_count + 1 WHERE slug = $1 AND status = \'PUBLISHED\'', [slug]).catch(() => {});
    }
    const headers = admin ? { 'Cache-Control': 'private, no-store' } : { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' };
    return NextResponse.json({ success: true, data: result.rows[0] }, { headers });
  } catch (error) {
    console.error('GET /api/blogs/[slug] error:', error);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  try {
    if (!requireRole(req, 'admin')) return unauthorized();
    await ensureBlogSchema();
    const { slug } = await params;
    const body = await req.json();
    const existing = await pool.query('SELECT id FROM blogs WHERE slug = $1', [slug]);
    if (!existing.rows[0]) return NextResponse.json({ success: false, error: 'Blog not found' }, { status: 404 });
    const updates = [];
    const values = [];
    const allowedFields = ['title', 'slug', 'excerpt', 'content', 'cover_image', 'category', 'tags', 'author_name', 'read_time', 'meta_title', 'meta_description', 'meta_keywords'];
    allowedFields.forEach((field) => {
      if (body[field] !== undefined) {
        values.push(body[field]);
        updates.push(`${field} = $${values.length}`);
      }
    });
    if (body.is_published != null) {
      values.push(Boolean(body.is_published));
      updates.push(`is_published = $${values.length}`);
      values.push(body.is_published ? 'PUBLISHED' : 'DRAFT');
      updates.push(`status = $${values.length}`);
    }
    if (!updates.length) return NextResponse.json({ success: false, error: 'No fields to update' }, { status: 400 });
    values.push(slug);
    const result = await pool.query(`UPDATE blogs SET ${updates.join(', ')}, updated_at = NOW() WHERE slug = $${values.length} RETURNING *`, values);
    for (const path of publicationPaths(result.rows[0].slug)) revalidatePath(path);
    return NextResponse.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('PATCH /api/blogs/[slug] error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update blog' }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    if (!requireRole(req, 'admin')) return unauthorized();
    const { slug } = await params;
    const result = await pool.query('DELETE FROM blogs WHERE slug = $1 RETURNING slug', [slug]);
    if (!result.rows[0]) return NextResponse.json({ success: false, error: 'Blog not found' }, { status: 404 });
    for (const path of publicationPaths(slug)) revalidatePath(path);
    return NextResponse.json({ success: true, message: 'Blog deleted successfully' });
  } catch (error) {
    console.error('DELETE /api/blogs/[slug] error:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete blog' }, { status: 500 });
  }
}
