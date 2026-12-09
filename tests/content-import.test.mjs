import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  BLOG_COLUMNS, EXAMPLE_EXTERNAL_ID, SEO_COLUMNS, assertUpload, consumeRateLimit, exampleBlogRow,
  isExampleRow, isPubliclyVisibleBlog, normalizeTags, parseCsv, parseJsonRecords, publicationPaths,
  recordsFromMatrix, resetRateLimit, sanitizeHtml, templateCsv, templateSheets, validateBlogRecord,
  validateSeoRecord,
} from '../src/lib/content-import.js';
import { readWorkbook, writeWorkbook } from '../src/lib/spreadsheet.js';
import { withTransaction } from '../src/lib/import-commit.js';
import { DEFAULT_SEO_PERMISSIONS } from '../src/lib/seo-policy.js';

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

function validBlog(overrides = {}) {
  return {
    title: 'Construction Budget Guide for Indian Homes 2026',
    slug: 'construction-budget-guide',
    category: 'Construction Guide',
    author: 'MTBOSS Editorial',
    introduction: 'This guide explains how a family can budget a residential building before work starts.',
    featuredImageUrl: 'https://example.com/construction.jpg',
    focusKeyword: 'construction budget',
    metaTitle: 'Construction Budget Guide for Indian Homes 2026',
    metaDescription: 'Learn how to budget a residential building in India, including materials, labor, finishes, and the costs that are easy to miss.',
    canonicalUrl: 'https://mtboss.in/blog/construction-budget-guide',
    sectionsJson: JSON.stringify([{ heading: 'Start with drawings', content: [{ type: 'paragraph', text: 'Freeze the drawings before ordering cement and steel.' }, { type: 'bullets', items: ['Check the soil report', 'Confirm the slab thickness'] }] }]),
    tags: 'Budget, budget, Cement',
    ...overrides,
  };
}

test('blog template contains the required columns and does not put the example in the data sheet', () => {
  const sheets = templateSheets('blog');
  const bytes = writeWorkbook(sheets);
  const workbook = readWorkbook(bytes);
  const data = workbook.sheets.find((sheet) => sheet.name === 'Blogs');
  const example = workbook.sheets.find((sheet) => sheet.name === 'Example');
  assert.deepEqual(data.rows[0], BLOG_COLUMNS);
  assert.equal(data.rows.length, 1);
  assert.equal(example.rows[1][0], EXAMPLE_EXTERNAL_ID);
  assert.equal(isExampleRow(recordsFromMatrix(example.rows)[0]), true);
  assert.ok(templateSheets('seo')[0].rows[0].includes('entityId'));
  assert.deepEqual(templateSheets('seo')[0].rows[0], SEO_COLUMNS);
});

test('xlsx, csv, and json parsers keep structured blog content and skip the example', () => {
  const csv = parseCsv(templateCsv('blog'));
  assert.equal(isExampleRow(recordsFromMatrix(csv)[0]), true);
  const json = parseJsonRecords(JSON.stringify({ rows: [exampleBlogRow(), validBlog()] }));
  assert.equal(json.ok, true);
  assert.equal(json.records.length, 1);
  assert.equal(json.records[0].slug, 'construction-budget-guide');
});

test('invalid JSON and invalid section JSON are rejected', () => {
  assert.equal(parseJsonRecords('{').ok, false);
  const invalid = validateBlogRecord(validBlog({ sectionsJson: '{not json' }));
  assert.equal(invalid.status, 'invalid');
  assert.ok(invalid.errors.some((error) => /sections json/i.test(error)));
});

test('required blog fields, slug format, tags, and unsupported blocks are validated', () => {
  const missing = validateBlogRecord({ title: 'Only a title' });
  assert.equal(missing.status, 'invalid');
  assert.ok(missing.errors.some((error) => /category/i.test(error)));
  const badSlug = validateBlogRecord(validBlog({ slug: 'Bad Slug!' }));
  assert.ok(badSlug.errors.some((error) => /slug format/i.test(error)));
  const tags = normalizeTags('Budget, budget, Cement');
  assert.deepEqual(tags, ['Budget', 'Cement']);
  const badBlock = validateBlogRecord(validBlog({ sectionsJson: JSON.stringify([{ heading: 'Bad', content: [{ type: 'video', text: 'nope' }] }]) }));
  assert.ok(badBlock.errors.some((error) => /unsupported/i.test(error)));
});

test('duplicate slugs and published records are not silently overwritten', () => {
  const slugs = new Set();
  const titles = new Set();
  const first = validateBlogRecord(validBlog(), { batchSlugs: slugs, batchTitles: titles });
  const duplicate = validateBlogRecord(validBlog(), { batchSlugs: slugs, batchTitles: titles });
  assert.equal(first.errors.length, 0);
  assert.ok(duplicate.errors.some((error) => /duplicated/i.test(error)));
  const published = validateBlogRecord(validBlog(), { existingBySlug: new Map([['construction-budget-guide', { id: 4, status: 'PUBLISHED' }]]), conflictAction: 'update_draft' });
  assert.ok(published.errors.some((error) => /published/i.test(error)));
  const version = validateBlogRecord(validBlog(), { existingBySlug: new Map([['construction-budget-guide', { id: 4, status: 'PUBLISHED' }]]), conflictAction: 'new_version' });
  assert.equal(version.errors.some((error) => /overwrite/i.test(error)), false);
  assert.equal(version.data.conflictAction, 'new_version');
});

test('unsafe HTML is rejected and sanitized', () => {
  const unsafe = validateBlogRecord(validBlog({ introduction: '<script>alert(1)</script><img src=x onerror=alert(1)>' }));
  assert.equal(unsafe.status, 'invalid');
  assert.match(sanitizeHtml('<script>alert(1)</script><p onclick="alert(1)">Hi</p>'), /Hi/);
  assert.doesNotMatch(sanitizeHtml('<script>alert(1)</script><p onclick="alert(1)">Hi</p>'), /script|onclick/i);
});

test('SEO import matches a stable id, slug, or path and never a display title', () => {
  const catalog = [{ entityType: 'PAGE', id: '12', slug: 'about', path: '/about', title: 'About us' }];
  const byTitle = validateSeoRecord({ entityType: 'PAGE', pageName: 'About us', metaTitle: 'About MTBOSS Construction Services in India', metaDescription: 'A'.repeat(150), focusKeyword: 'construction company', canonicalUrl: 'https://mtboss.in/about' }, { catalog, batchIds: new Set() });
  assert.ok(byTitle.errors.some((error) => /display title|stable/i.test(error)));
  const byPath = validateSeoRecord({ entityType: 'PAGE', pagePath: '/about', metaTitle: 'About MTBOSS Construction Services in India', metaDescription: 'A'.repeat(150), focusKeyword: 'construction company', canonicalUrl: 'https://mtboss.in/about' }, { catalog, batchIds: new Set() });
  assert.equal(byPath.data.matchedEntityId, '12');
  const duplicate = validateSeoRecord({ entityType: 'PAGE', pagePath: '/about', focusKeyword: 'construction company' }, { catalog, batchIds: new Set(['PAGE:12']) });
  assert.ok(duplicate.errors.some((error) => /duplicate/i.test(error)));
});

test('import transaction rolls back when a write fails', async () => {
  const calls = [];
  const client = { async query(sql) { calls.push(sql); if (sql === 'INSERT') throw new Error('boom'); return { rows: [] }; } };
  await assert.rejects(() => withTransaction(client, async (tx) => { await tx.query('INSERT'); }));
  assert.deepEqual(calls, ['BEGIN', 'INSERT', 'ROLLBACK']);
});

test('public visibility, publication paths, uploads, and rate limits are enforced', () => {
  assert.equal(isPubliclyVisibleBlog({ status: 'DRAFT', is_published: false }), false);
  assert.equal(isPubliclyVisibleBlog({ status: 'PUBLISHED', is_published: true }), true);
  assert.equal(isPubliclyVisibleBlog({ status: 'SCHEDULED', publishDate: '2999-01-01' }), false);
  assert.deepEqual(publicationPaths('my-article'), ['/blog', '/sitemap.xml', '/blog/my-article']);
  assert.equal(assertUpload({ filename: 'malware.exe', mime: 'application/octet-stream', bytes: Buffer.from('MZ') }).ok, false);
  assert.equal(assertUpload({ filename: 'blogs.csv', mime: 'text/csv', bytes: Buffer.alloc(0) }).ok, false);
  resetRateLimit();
  for (let i = 0; i < 10; i += 1) assert.equal(consumeRateLimit('tester', 10, 1000, 5000).allowed, true);
  assert.equal(consumeRateLimit('tester', 10, 1000, 5000).allowed, false);
});

test('permissions, public queries, direct publishing, and responsive layout stay server-enforced', () => {
  assert.equal(DEFAULT_SEO_PERMISSIONS.includes('seo.publish'), true);
  assert.equal(DEFAULT_SEO_PERMISSIONS.includes('seo.blog.import'), true);
  assert.match(read('src/app/api/seo/imports/route.js'), /seo\.blog\.import/);
  assert.match(read('src/app/api/admin/blogs/reviews/[id]/route.js'), /requireAdmin/);
  assert.doesNotMatch(read('src/app/api/admin/blogs/reviews/[id]/route.js'), /requireSeoStaff/);
  assert.match(read('src/app/api/admin/blogs/reviews/[id]/route.js'), /revalidatePath/);
  assert.match(read('src/lib/blogs-public.js'), /status = 'PUBLISHED'/);
  assert.match(read('src/app/api/blogs/[slug]/route.js'), /PUBLIC_BLOG_WHERE/);
  assert.doesNotMatch(read('src/app/blog/page.jsx'), /blog-defaults/);
  assert.doesNotMatch(read('src/app/blog/BlogListing.jsx'), /blog-defaults/);
  assert.match(read('src/app/seo/seo.css'), /max-width:\s*640px/);
  assert.match(read('src/app/seo/seo.css'), /overflow:\s*auto/);
  assert.match(read('src/app/seo/layout.jsx'), /seo-side/);
});
