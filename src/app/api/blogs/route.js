import pool from '@/lib/db';
import { NextResponse } from 'next/server';
import { requireRole, unauthorized } from '@/lib/auth';
import { ensureBlogSchema } from '@/lib/blog-schema';
import { listPublishedBlogs } from '@/lib/blogs-public';

function slugify(text) {
  return String(text || '').toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
}

export async function GET(req) {
  try {
    await ensureBlogSchema();
    const { searchParams } = new URL(req.url);
    const all = searchParams.get('all') === '1';
    if (all) {
      if (!requireRole(req, 'admin')) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
      const result = await pool.query(
        `SELECT id, slug, title, excerpt, cover_image, category, tags, author_name, read_time,
                meta_title, meta_description, meta_keywords, is_published, status, views_count, created_at, updated_at
           FROM blogs ORDER BY created_at DESC LIMIT 200`
      );
      return NextResponse.json({ success: true, data: result.rows, pagination: { page: 1, limit: 200, total: result.rows.length, pages: 1 } });
    }
    const result = await listPublishedBlogs({
      page: searchParams.get('page'),
      limit: searchParams.get('limit'),
      category: searchParams.get('category') || '',
      search: searchParams.get('search') || '',
      tag: searchParams.get('tag') || '',
    });
    return NextResponse.json({ success: true, ...result }, { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } });
  } catch (error) {
    console.error('GET /api/blogs error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch blogs' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    if (!requireRole(req, 'admin')) return unauthorized();
    await ensureBlogSchema();
    const body = await req.json();
    const title = String(body.title || '').trim();
    const content = String(body.content || '').trim();
    if (!title) return NextResponse.json({ success: false, error: 'Title is required' }, { status: 400 });
    if (!content) return NextResponse.json({ success: false, error: 'Content is required' }, { status: 400 });
    const slug = slugify(body.slug || title);
    const isPublished = body.is_published !== false;
    const tags = Array.isArray(body.tags) ? body.tags : (body.tags ? String(body.tags).split(',').map((tag) => tag.trim()).filter(Boolean) : []);
    const result = await pool.query(
      `INSERT INTO blogs (
         slug, title, excerpt, content, cover_image, category, tags, author_name, read_time,
         meta_title, meta_description, meta_keywords, is_published, status, publish_date, published_at, views_count, created_at, updated_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,NOW(),CASE WHEN $13 THEN NOW() ELSE NULL END,0,NOW(),NOW())
       RETURNING *`,
      [
        slug, title, body.excerpt || title, content,
        body.cover_image || 'https://images.unsplash.com/photo-1541888946425-d0fbb186156a?auto=format&fit=crop&w=1200&q=80',
        body.category || 'Construction Guide', tags, body.author_name || 'MTBOSS Editorial', body.read_time || '5 min read',
        body.meta_title || title, body.meta_description || body.excerpt || title, body.meta_keywords || '',
        isPublished, isPublished ? 'PUBLISHED' : 'DRAFT',
      ]
    );
    return NextResponse.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('POST /api/blogs error:', error);
    if (error.code === '23505') return NextResponse.json({ success: false, error: 'An article with this slug already exists.' }, { status: 409 });
    return NextResponse.json({ success: false, error: 'Failed to create blog post' }, { status: 500 });
  }
}
