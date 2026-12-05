import { NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';
import pool from '@/lib/db';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { PUBLIC_BLOG_WHERE } from '@/lib/blogs-public';

const sitemapPath = () => path.join(process.cwd(), 'public', 'sitemap.xml');
const escapeXml = (value) => String(value).replace(/[<>&'"]/g, (char) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[char]));

export async function GET(req) {
  const staff = await requireSeoStaff(req, 'seo.sitemap.view');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  try {
    const xml = await fs.readFile(sitemapPath(), 'utf8');
    return NextResponse.json({ success: true, urls: (xml.match(/<loc>/g) || []).length, xml });
  } catch {
    return NextResponse.json({ success: true, urls: 0, xml: '' });
  }
}

export async function POST(req) {
  const staff = await requireSeoStaff(req, 'seo.sitemap.regenerate');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const canonicals = await pool.query(`SELECT DISTINCT live_fields->>'canonicalUrl' AS url FROM seo_records WHERE live_fields->>'canonicalUrl' ~ '^https?://'`);
  const origin = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.MTBOSS.in').replace(/\/$/, '');
  const publicOrigin = /localhost|127\.0\.0\.1/i.test(origin) ? 'https://www.MTBOSS.in' : origin;
  let blogUrls = [`${publicOrigin}/blog`, ...canonicals.rows.map((row) => row.url)];
  try {
    const blogs = await pool.query(`SELECT slug, canonical_url FROM blogs WHERE ${PUBLIC_BLOG_WHERE}`);
    blogUrls.push(...blogs.rows.map((blog) => {
      const canonical = blog.canonical_url && !/localhost|127\.0\.0\.1/i.test(blog.canonical_url)
        ? blog.canonical_url
        : `${publicOrigin}/blog/${blog.slug}`;
      return canonical;
    }));
  } catch { /* blogs are added when the blog schema is available */ }
  let xml = await fs.readFile(sitemapPath(), 'utf8').catch(() => '');
  if (!xml.includes('<urlset')) {
    xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n</urlset>\n';
  }
  const missing = [...new Set(blogUrls.filter(Boolean))].filter((url) => !xml.includes(`<loc>${url}</loc>`));
  if (missing.length) {
    const block = missing.map((url) => `  <url>\n    <loc>${escapeXml(url)}</loc>\n    <priority>0.7</priority>\n  </url>\n`).join('');
    xml = xml.replace('</urlset>', `${block}</urlset>`);
    await fs.writeFile(sitemapPath(), xml, 'utf8');
  }
  const urlCount = (xml.match(/<loc>/g) || []).length;
  await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'SITEMAP_REGENERATED', targetType: 'SITEMAP', targetId: 'public/sitemap.xml', req, newValues: { urls: urlCount, added: missing.length } });
  return NextResponse.json({ success: true, urls: urlCount, added: missing.length });
}
