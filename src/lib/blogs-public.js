import pool from './db';
import { ensureBlogSchema } from './blog-schema';
import { DEFAULT_BLOGS } from './blog-defaults.mjs';
import { isPubliclyVisibleBlog } from './content-import.js';

export const PUBLIC_BLOG_WHERE = `(
  (status = 'PUBLISHED' AND COALESCE(is_published, TRUE) = TRUE AND (publish_date IS NULL OR publish_date <= NOW()))
  OR (status = 'SCHEDULED' AND publish_date IS NOT NULL AND publish_date <= NOW())
)`;

const SUMMARY_FIELDS = `id, slug, title, excerpt, cover_image, featured_image_alt, category, tags, author_name,
  read_time, views_count, created_at, publish_date, updated_at`;

function fallbackDetail(blog) {
  return {
    ...blog,
    subtitle: '',
    introduction: '',
    featured_image_alt: blog.title,
    status: 'PUBLISHED',
    is_published: true,
    publish_date: blog.created_at,
    updated_at: blog.created_at,
    render_source: 'markdown',
    sections_json: [],
    canonical_url: '',
    robots_index: true,
    robots_follow: true,
    schema_type: 'BlogPosting',
    focus_keyword: String(blog.meta_keywords || '').split(',')[0].trim(),
  };
}

function fallbackSummaries() {
  return DEFAULT_BLOGS.filter((blog) => isPubliclyVisibleBlog({ ...blog, status: 'PUBLISHED', is_published: true })).map((blog) => ({
    id: null,
    slug: blog.slug,
    title: blog.title,
    excerpt: blog.excerpt,
    cover_image: blog.cover_image,
    featured_image_alt: blog.title,
    category: blog.category,
    tags: blog.tags || [],
    author_name: blog.author_name,
    read_time: blog.read_time,
    views_count: blog.views_count || 0,
    created_at: blog.created_at,
    publish_date: blog.created_at,
    updated_at: blog.created_at,
  }));
}

function applyFallbackFilters(rows, { category, search, tag }) {
  const term = String(search || '').trim().toLowerCase();
  return rows.filter((blog) => {
    if (category && category !== 'All' && blog.category !== category) return false;
    if (tag && !(blog.tags || []).some((item) => item.toLowerCase() === tag.toLowerCase())) return false;
    if (!term) return true;
    return blog.title.toLowerCase().includes(term)
      || String(blog.excerpt || '').toLowerCase().includes(term)
      || (blog.tags || []).some((item) => item.toLowerCase().includes(term));
  });
}

async function promoteDueBlogs() {
  await pool.query(
    `UPDATE blogs SET status = 'PUBLISHED', is_published = TRUE, published_at = COALESCE(published_at, NOW()), updated_at = NOW()
      WHERE status = 'SCHEDULED' AND publish_date IS NOT NULL AND publish_date <= NOW()`
  );
}

export async function listPublishedBlogs({ page = 1, limit = 24, category = '', search = '', tag = '' } = {}) {
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 24));
  const safePage = Math.max(1, Number(page) || 1);
  try {
    await ensureBlogSchema();
    await promoteDueBlogs();
    const params = [];
    const where = [PUBLIC_BLOG_WHERE];
    if (category && category !== 'All') {
      params.push(category);
      where.push(`category = $${params.length}`);
    }
    if (tag) {
      params.push(tag.toLowerCase());
      where.push(`EXISTS (SELECT 1 FROM unnest(COALESCE(tags, ARRAY[]::text[])) AS item WHERE LOWER(item) = $${params.length})`);
    }
    if (search && search.trim()) {
      params.push(`%${search.trim().toLowerCase()}%`);
      where.push(`(LOWER(title) LIKE $${params.length} OR LOWER(COALESCE(excerpt, '')) LIKE $${params.length} OR EXISTS (SELECT 1 FROM unnest(COALESCE(tags, ARRAY[]::text[])) AS item WHERE LOWER(item) LIKE $${params.length}))`);
    }
    const whereSql = `WHERE ${where.join(' AND ')}`;
    const count = await pool.query(`SELECT COUNT(*)::int AS total FROM blogs ${whereSql}`, params);
    const total = count.rows[0]?.total || 0;
    const listParams = [...params, safeLimit, (safePage - 1) * safeLimit];
    const result = await pool.query(
      `SELECT ${SUMMARY_FIELDS} FROM blogs ${whereSql}
        ORDER BY COALESCE(publish_date, created_at) DESC
        LIMIT $${listParams.length - 1} OFFSET $${listParams.length}`,
      listParams
    );
    return {
      data: result.rows,
      pagination: { page: safePage, limit: safeLimit, total, pages: Math.max(1, Math.ceil(total / safeLimit)) },
      source: 'database',
    };
  } catch (error) {
    console.error('Published blog list fell back to bundled articles:', error.message);
    const filtered = applyFallbackFilters(fallbackSummaries(), { category, search, tag });
    const start = (safePage - 1) * safeLimit;
    return {
      data: filtered.slice(start, start + safeLimit),
      pagination: { page: safePage, limit: safeLimit, total: filtered.length, pages: Math.max(1, Math.ceil(filtered.length / safeLimit)) },
      source: 'fallback',
    };
  }
}

export async function getPublishedBlogBySlug(slug, { countView = false } = {}) {
  try {
    await ensureBlogSchema();
    await promoteDueBlogs();
    const result = await pool.query(`SELECT * FROM blogs WHERE slug = $1 AND ${PUBLIC_BLOG_WHERE} LIMIT 1`, [slug]);
    const blog = result.rows[0];
    if (!blog) return null;
    if (countView) pool.query('UPDATE blogs SET views_count = views_count + 1 WHERE id = $1 AND status = \'PUBLISHED\'', [blog.id]).catch(() => {});
    const related = await pool.query(
      `SELECT ${SUMMARY_FIELDS} FROM blogs
        WHERE slug <> $1 AND ${PUBLIC_BLOG_WHERE}
        ORDER BY CASE WHEN category = $2 THEN 0 ELSE 1 END, COALESCE(publish_date, created_at) DESC
        LIMIT 3`,
      [slug, blog.category]
    );
    return { blog, related: related.rows, source: 'database' };
  } catch (error) {
    console.error('Published blog detail fell back to bundled articles:', error.message);
    const blog = DEFAULT_BLOGS.find((item) => item.slug === slug);
    if (!blog) return null;
    const related = DEFAULT_BLOGS.filter((item) => item.slug !== slug).slice(0, 3).map((item) => fallbackSummaries().find((summary) => summary.slug === item.slug));
    return { blog: fallbackDetail(blog), related: related.filter(Boolean), source: 'fallback' };
  }
}
