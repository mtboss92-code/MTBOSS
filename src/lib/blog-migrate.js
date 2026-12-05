import { readFileSync } from 'node:fs';
import path from 'node:path';
import pool from './db.js';
import { DEFAULT_BLOGS } from './blog-defaults.mjs';
import { markdownToSections } from './content-import.js';
import { replaceSections } from './blog-records.js';

const SCHEMA_PATH = path.resolve(process.cwd(), 'database/migrations/20261204_blog_seo_content_import.sql');

export async function applyBlogSchema(client = pool) {
  const sql = readFileSync(SCHEMA_PATH, 'utf8');
  await client.query(sql);
}

export async function migrateLegacyBlogs(client = pool) {
  const configuredOrigin = (process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || '').replace(/\/$/, '');
  const origin = configuredOrigin && !/localhost|127\.0\.0\.1/i.test(configuredOrigin)
    ? configuredOrigin
    : 'https://www.MTBOSS.in';
  const report = { inserted: [], skipped: [], backfilled: [], errors: [] };
  for (const blog of DEFAULT_BLOGS) {
    try {
      const existing = await client.query(
        'SELECT id, sections_json, focus_keyword, external_id FROM blogs WHERE slug = $1',
        [blog.slug]
      );
      if (existing.rows[0]) {
        const row = existing.rows[0];
        if (!row.sections_json) {
          const sections = markdownToSections(blog.content);
          await client.query(
            `UPDATE blogs
                SET sections_json = $2::jsonb,
                    external_id = COALESCE(external_id, $3),
                    focus_keyword = COALESCE(NULLIF(focus_keyword, ''), $4),
                    canonical_url = COALESCE(NULLIF(canonical_url, ''), $5),
                    featured_image_alt = COALESCE(NULLIF(featured_image_alt, ''), title)
              WHERE id = $1`,
            [
              row.id,
              JSON.stringify(sections),
              `legacy-${blog.slug}`.slice(0, 160),
              String(blog.meta_keywords || '').split(',')[0].trim(),
              `${origin}/blog/${blog.slug}`,
            ]
          );
          await replaceSections(client, row.id, sections);
          report.backfilled.push(blog.slug);
        }
        report.skipped.push(blog.slug);
        continue;
      }
      const sections = markdownToSections(blog.content);
      const inserted = await client.query(
        `INSERT INTO blogs (
           external_id, slug, title, excerpt, content, cover_image, category, tags, author_name, read_time,
           meta_title, meta_description, meta_keywords, is_published, views_count, created_at, updated_at,
           status, publish_date, published_at, sections_json, render_source, focus_keyword, canonical_url,
           featured_image_alt, robots_index, robots_follow, schema_type
         ) VALUES (
           $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,TRUE,$14,$15,$15,
           'PUBLISHED',$15,$15,$16::jsonb,'markdown',$17,$18,$19,TRUE,TRUE,'BlogPosting'
         )
         ON CONFLICT (slug) DO NOTHING
         RETURNING id`,
        [
          `legacy-${blog.slug}`.slice(0, 160), blog.slug, blog.title, blog.excerpt, blog.content, blog.cover_image,
          blog.category, blog.tags || [], blog.author_name, blog.read_time, blog.meta_title, blog.meta_description,
          blog.meta_keywords, blog.views_count || 0, blog.created_at, JSON.stringify(sections),
          String(blog.meta_keywords || '').split(',')[0].trim(), `${origin}/blog/${blog.slug}`, blog.title,
        ]
      );
      if (!inserted.rows[0]) report.skipped.push(blog.slug);
      else {
        await replaceSections(client, inserted.rows[0].id, sections);
        report.inserted.push(blog.slug);
      }
    } catch (error) {
      report.errors.push({ slug: blog.slug, error: error.message });
    }
  }
  return report;
}
