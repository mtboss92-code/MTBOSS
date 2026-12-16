import pool from './db.js';
import { BASE_SITEMAP_ENTRIES } from './base-sitemap-urls.js';
import { PUBLIC_BLOG_WHERE } from './blogs-public.js';

const CHANGE_FREQUENCIES = new Set(['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never']);

const escapeXml = (value) => String(value).replace(/[<>&'"]/g, (char) => (
  { '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[char]
));

export function configuredSitemapOrigin() {
  const configured = (process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || '').replace(/\/$/, '');
  if (!configured || /localhost|127\.0\.0\.1/i.test(configured)) return 'https://www.mtboss.in';
  return configured;
}

function normalizeUrl(rawUrl, origin) {
  const value = String(rawUrl || '').trim();
  if (!value || /localhost|127\.0\.0\.1/i.test(value)) return '';
  return value.replace(/^https?:\/\/(?:www\.)?mtboss\.in(?=\/|$)/i, origin);
}

function toIsoDate(value) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export async function getSitemapEntries() {
  const origin = configuredSitemapOrigin();
  const entries = new Map();

  for (const item of BASE_SITEMAP_ENTRIES) {
    const url = normalizeUrl(item.url, origin);
    if (!url) continue;
    entries.set(url, {
      url,
      changeFrequency: 'weekly',
      priority: Number.isFinite(Number(item.priority)) ? Number(item.priority) : 0.7,
    });
  }

  entries.set(origin, { url: origin, changeFrequency: 'weekly', priority: 1 });
  entries.set(`${origin}/blog`, { url: `${origin}/blog`, changeFrequency: 'weekly', priority: 0.8 });

  const excludedUrls = new Set();

  try {
    const blogs = await pool.query(
      `SELECT slug, canonical_url, updated_at, publish_date, created_at,
              (${PUBLIC_BLOG_WHERE}) AS is_live
         FROM blogs
        ORDER BY COALESCE(publish_date, created_at) DESC
        LIMIT 5000`
    );
    for (const blog of blogs.rows) {
      const blogUrl = `${origin}/blog/${blog.slug}`;
      const canonical = normalizeUrl(blog.canonical_url, origin) || blogUrl;
      if (!blog.is_live) {
        entries.delete(blogUrl);
        entries.delete(canonical);
        excludedUrls.add(blogUrl);
        excludedUrls.add(canonical);
        continue;
      }
      excludedUrls.delete(canonical);
      entries.set(canonical, {
        url: canonical,
        lastModified: toIsoDate(blog.updated_at || blog.publish_date || blog.created_at),
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }
  } catch {
    // Base entries remain available when the blog table is unavailable.
  }

  try {
    const pages = await pool.query(
      `SELECT slug, canonical_url, status, deleted_at, sitemap_include, sitemap_priority,
              change_frequency, published_at, updated_at
         FROM seo_landing_pages
        ORDER BY published_at DESC NULLS LAST, id DESC
        LIMIT 5000`
    );
    for (const page of pages.rows) {
      const landingUrl = `${origin}/landing/${page.slug}`;
      const canonical = normalizeUrl(page.canonical_url, origin) || landingUrl;
      const include = page.status === 'PUBLISHED' && !page.deleted_at && page.sitemap_include !== false;
      if (!include) {
        entries.delete(landingUrl);
        entries.delete(canonical);
        excludedUrls.add(landingUrl);
        excludedUrls.add(canonical);
        continue;
      }
      excludedUrls.delete(canonical);
      const priority = Number.isFinite(Number(page.sitemap_priority))
        ? Math.min(1, Math.max(0, Number(page.sitemap_priority)))
        : 0.7;
      const freq = String(page.change_frequency || '').toLowerCase();
      entries.set(canonical, {
        url: canonical,
        lastModified: toIsoDate(page.updated_at || page.published_at),
        changeFrequency: CHANGE_FREQUENCIES.has(freq) ? freq : 'weekly',
        priority,
      });
    }
  } catch {
    // Landing pages are optional until the CMS migration is applied.
  }

  try {
    const records = await pool.query(
      `SELECT DISTINCT live_fields->>'canonicalUrl' AS url
         FROM seo_records
        WHERE live_fields->>'canonicalUrl' ~ '^https?://'`
    );
    for (const row of records.rows) {
      const url = normalizeUrl(row.url, origin);
      if (!url || excludedUrls.has(url) || entries.has(url)) continue;
      entries.set(url, { url, changeFrequency: 'weekly', priority: 0.7 });
    }
  } catch {
    // Optional seo_records lookup.
  }

  return [...entries.values()];
}

export function renderSitemapXml(entries = []) {
  const body = entries.map((entry) => {
    const lines = [`  <url>`, `    <loc>${escapeXml(entry.url)}</loc>`];
    if (entry.lastModified) lines.push(`    <lastmod>${escapeXml(entry.lastModified)}</lastmod>`);
    if (entry.changeFrequency) lines.push(`    <changefreq>${escapeXml(entry.changeFrequency)}</changefreq>`);
    if (entry.priority != null) lines.push(`    <priority>${Number(entry.priority).toFixed(1)}</priority>`);
    lines.push(`  </url>`);
    return lines.join('\n');
  }).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}
