import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import pool from '../src/lib/db.js';

const APP_DIR = fileURLToPath(new URL('../src/app/', import.meta.url));
const HARDCODED_PREFIX = 'hardcoded:';

function cleanJsString(value = '') {
  return String(value)
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"')
    .replace(/\\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function property(source, name) {
  const match = String(source).match(new RegExp(`\\b${name}\\s*:\\s*(['\"\x60])([\\s\\S]*?)\\1`));
  return cleanJsString(match?.[2] || '');
}

function openGraphImage(source) {
  const match = String(source).match(/\bimages\s*:\s*\[\s*\{[\s\S]*?\burl\s*:\s*(['"`])([\s\S]*?)\1/);
  return cleanJsString(match?.[2] || '');
}

function bannerImage(source) {
  const text = String(source || '');
  const image = text.match(/<(?:Image|img)\b[\s\S]{0,800}?\bsrc\s*=\s*(?:\{\s*)?(['"`])([^'"`]+)\1/);
  if (image?.[2]) return cleanJsString(image[2]);
  const background = text.match(/\bbackgroundImage\s*:\s*(['"`])url\(([^)]+)\)\1/);
  return cleanJsString(background?.[2]?.replace(/^['"]|['"]$/g, '') || '');
}

function routeFromDirectory(directory) {
  const relative = path.relative(APP_DIR, directory).split(path.sep);
  const routeParts = relative.filter((segment) => segment && !/^\(.*\)$/.test(segment));
  if (!routeParts.length || routeParts.some((segment) => segment.startsWith('[') || segment.startsWith('@'))) return '';
  return `/${routeParts.join('/')}`;
}

function titleFromSlug(slug) {
  return slug.split('-').filter(Boolean).map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

async function walk(directory, output = []) {
  const entries = await readdir(directory, { withFileTypes: true });
  const names = new Set(entries.map((entry) => entry.name.toLowerCase()));
  const hasPage = names.has('page.jsx');
  const hasBanner = names.has('banner.jsx');
  const hasContent = names.has('content.jsx');
  if (hasPage && hasBanner && hasContent) output.push(directory);
  for (const entry of entries) {
    if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'api') {
      await walk(path.join(directory, entry.name), output);
    }
  }
  return output;
}

async function readHardcodedDirectory(directory) {
  const route = routeFromDirectory(directory);
  if (!route) return null;
  const pageFile = path.join(directory, 'page.jsx');
  const [source, bannerSource] = await Promise.all([
    readFile(pageFile, 'utf8'),
    readFile(path.join(directory, 'Banner.jsx'), 'utf8').catch(() => ''),
  ]);
  const slug = route.split('/').filter(Boolean).at(-1)?.toLowerCase() || '';
  if (!slug) return null;
  const title = property(source, 'title') || titleFromSlug(slug);
  const description = property(source, 'description');
  const keywords = property(source, 'keywords');
  const canonical = property(source, 'canonical') || `https://www.MTBOSS.in${route}`;
  const metadataImage = openGraphImage(source);
  const featuredImage = bannerImage(bannerSource) || metadataImage;
  const imageAlt = property(source, 'alt');
  return {
    external_id: `${HARDCODED_PREFIX}${route}`,
    slug,
    title,
    short_description: description,
    featured_image_url: featuredImage,
    featured_image_alt: imageAlt || title,
    meta_title: title,
    meta_description: description,
    focus_keyword: keywords.split(',')[0]?.trim() || title,
    secondary_keywords: keywords,
    canonical_url: canonical,
    og_title: property(source, 'title') || title,
    og_description: description,
    og_image_url: metadataImage || featuredImage,
    twitter_title: title,
    twitter_description: description,
    twitter_image_url: metadataImage || featuredImage,
    robots_index: true,
    robots_follow: true,
    sitemap_include: true,
    sitemap_priority: 0.7,
    change_frequency: 'weekly',
    hero_json: { badge: 'MT BOSS', h1: title, subtitle: '', description, imageUrl: featuredImage, imageAlt: imageAlt || title, primaryCtaText: '', primaryCtaHref: '', secondaryCtaText: '', secondaryCtaHref: '', phone: '', theme: 'blue', stats: [] },
    content_sections_json: [],
    faqs_json: [],
    related_service_ids: [],
    related_links_json: [],
    schema_json: null,
  };
}

export async function discoverHardcodedSeoPages() {
  const directories = await walk(APP_DIR);
  const pages = [];
  const batchSize = 30;
  for (let i = 0; i < directories.length; i += batchSize) {
    const batch = directories.slice(i, i + batchSize);
    const items = await Promise.all(batch.map(readHardcodedDirectory));
    for (const item of items) {
      if (item) pages.push(item);
    }
  }
  return pages.sort((a, b) => a.slug.localeCompare(b.slug));
}

export async function backfillHardcodedSeoPages(client, options = {}) {
  const pages = Array.isArray(options?.discoveredPages)
    ? options.discoveredPages
    : await discoverHardcodedSeoPages();
  if (!pages.length) return { discovered: 0, inserted: 0, updated: 0, protected: 0 };

  const existing = await client.query(
    `SELECT slug, external_id FROM seo_landing_pages WHERE slug = ANY($1::text[])`,
    [pages.map((page) => page.slug)],
  );
  const existingBySlug = new Map(existing.rows.map((row) => [row.slug, row.external_id]));
  const inserted = pages.filter((page) => !existingBySlug.has(page.slug)).length;
  const updated = pages.filter((page) => existingBySlug.get(page.slug) === page.external_id).length;
  const protectedRows = pages.length - inserted - updated;

  await client.query(
    `WITH incoming AS (
       SELECT * FROM jsonb_to_recordset($1::jsonb) AS item(
         external_id text, slug text, title text, short_description text,
         featured_image_url text, featured_image_alt text, meta_title text, meta_description text,
         focus_keyword text, secondary_keywords text, canonical_url text,
         og_title text, og_description text, og_image_url text,
         twitter_title text, twitter_description text, twitter_image_url text,
         robots_index boolean, robots_follow boolean, sitemap_include boolean,
         sitemap_priority numeric, change_frequency text, hero_json jsonb,
         content_sections_json jsonb, faqs_json jsonb, related_service_ids bigint[],
         related_links_json jsonb, schema_json jsonb
       )
     )
     INSERT INTO seo_landing_pages (
       external_id, slug, title, short_description, status,
       featured_image_url, featured_image_alt, meta_title, meta_description,
       focus_keyword, secondary_keywords, canonical_url, og_title, og_description, og_image_url,
       twitter_title, twitter_description, twitter_image_url, robots_index, robots_follow,
       sitemap_include, sitemap_priority, change_frequency, hero_json, content_sections_json,
       faqs_json, related_service_ids, related_links_json, schema_json,
       published_at, created_at, updated_at
     )
     SELECT external_id, slug, title, NULLIF(short_description, ''), 'PUBLISHED',
            NULLIF(featured_image_url, ''), NULLIF(featured_image_alt, ''), NULLIF(meta_title, ''), NULLIF(meta_description, ''),
            NULLIF(focus_keyword, ''), NULLIF(secondary_keywords, ''), NULLIF(canonical_url, ''),
            NULLIF(og_title, ''), NULLIF(og_description, ''), NULLIF(og_image_url, ''),
            NULLIF(twitter_title, ''), NULLIF(twitter_description, ''), NULLIF(twitter_image_url, ''),
            robots_index, robots_follow, sitemap_include, sitemap_priority, change_frequency,
            hero_json, content_sections_json, faqs_json, related_service_ids, related_links_json, schema_json,
            NOW(), NOW(), NOW()
       FROM incoming
     ON CONFLICT (slug) DO UPDATE SET
       title = EXCLUDED.title,
       short_description = EXCLUDED.short_description,
       featured_image_url = EXCLUDED.featured_image_url,
       featured_image_alt = EXCLUDED.featured_image_alt,
       meta_title = EXCLUDED.meta_title,
       meta_description = EXCLUDED.meta_description,
       focus_keyword = EXCLUDED.focus_keyword,
       secondary_keywords = EXCLUDED.secondary_keywords,
       canonical_url = EXCLUDED.canonical_url,
       og_title = EXCLUDED.og_title,
       og_description = EXCLUDED.og_description,
       og_image_url = EXCLUDED.og_image_url,
       twitter_title = EXCLUDED.twitter_title,
       twitter_description = EXCLUDED.twitter_description,
       twitter_image_url = EXCLUDED.twitter_image_url,
       robots_index = EXCLUDED.robots_index,
       robots_follow = EXCLUDED.robots_follow,
       sitemap_include = EXCLUDED.sitemap_include,
       sitemap_priority = EXCLUDED.sitemap_priority,
       change_frequency = EXCLUDED.change_frequency,
       hero_json = EXCLUDED.hero_json,
       status = 'PUBLISHED',
       deleted_at = NULL,
       published_at = COALESCE(seo_landing_pages.published_at, NOW()),
       updated_at = NOW()
     WHERE seo_landing_pages.external_id = EXCLUDED.external_id`,
    [JSON.stringify(pages)],
  );
  return { discovered: pages.length, inserted, updated, protected: protectedRows };
}

async function runStandalone() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const report = await backfillHardcodedSeoPages(client);
    await client.query('COMMIT');
    console.log(`[hardcoded-seo] discovered=${report.discovered} inserted=${report.inserted} updated=${report.updated} protected=${report.protected}`);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  runStandalone().catch((error) => {
    console.error('[hardcoded-seo] backfill failed:', error?.message || error);
    process.exitCode = 1;
  });
}
