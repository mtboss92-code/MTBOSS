import { readFileSync } from 'node:fs';
import path from 'node:path';
import pool from '@/lib/db';
import { PUBLIC_BLOG_WHERE } from '@/lib/blogs-public';

export const revalidate = 60;

function configuredOrigin() {
  const configured = (process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || '').replace(/\/$/, '');
  if (!configured || /localhost|127\.0\.0\.1/i.test(configured)) return 'https://www.MTBOSS.in';
  return configured;
}

function existingEntries() {
  try {
    const xml = readFileSync(path.join(process.cwd(), 'public', 'sitemap.xml'), 'utf8');
    return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim()).filter(Boolean);
  } catch {
    return [];
  }
}

export default async function sitemap() {
  const origin = configuredOrigin();
  const urls = new Set(existingEntries());
  urls.add(origin);
  urls.add(`${origin}/blog`);
  try {
    const blogs = await pool.query(
      `SELECT slug, canonical_url, updated_at, publish_date, created_at
         FROM blogs
        WHERE ${PUBLIC_BLOG_WHERE}
        ORDER BY COALESCE(publish_date, created_at) DESC
        LIMIT 2000`
    );
    for (const blog of blogs.rows) {
      const canonical = blog.canonical_url && !/localhost|127\.0\.0\.1/i.test(blog.canonical_url)
        ? blog.canonical_url
        : `${origin}/blog/${blog.slug}`;
      urls.add(canonical);
    }
  } catch {
    // The public sitemap file remains available when the database is unreachable.
  }
  try {
    const pages = await pool.query(
      `SELECT slug, canonical_url, sitemap_include, sitemap_priority
         FROM seo_landing_pages
        WHERE status = 'PUBLISHED' AND deleted_at IS NULL AND COALESCE(sitemap_include, TRUE) = TRUE
        ORDER BY published_at DESC NULLS LAST
        LIMIT 2000`
    );
    for (const page of pages.rows) {
      const canonical = page.canonical_url && !/localhost|127\.0\.0\.1/i.test(page.canonical_url)
        ? page.canonical_url
        : `${origin}/landing/${page.slug}`;
      urls.add(canonical);
    }
  } catch {
    // Landing pages are optional until the CMS migration is applied.
  }
  return [...urls].map((url) => ({
    url,
    changeFrequency: 'weekly',
    priority: url === origin ? 1 : url.endsWith('/blog') ? 0.8 : 0.7,
  }));
}
