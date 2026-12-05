import { seoFieldsFromBlog } from './content-import.js';

function httpError(message, status = 400) {
  return Object.assign(new Error(message), { status });
}

export function blogToEditor(row = {}) {
  const secondary = Array.isArray(row.secondaryKeywords)
    ? row.secondaryKeywords
    : String(row.secondary_keywords || row.secondaryKeywords || '').split(',').map((item) => item.trim()).filter(Boolean);
  return {
    id: row.id,
    externalId: row.external_id || row.externalId || '',
    slug: row.slug || '',
    title: row.title || '',
    subtitle: row.subtitle || '',
    excerpt: row.excerpt || '',
    category: row.category || '',
    author: row.author_name || row.author || '',
    publishDate: row.publish_date || row.publishDate || '',
    readTime: row.read_time || row.readTime || '',
    featuredImageUrl: row.cover_image || row.featuredImageUrl || '',
    featuredImageAlt: row.featured_image_alt || row.featuredImageAlt || '',
    content: row.content || '',
    introduction: row.introduction || '',
    sections: row.sections_json || row.sections || [],
    tags: Array.isArray(row.tags) ? row.tags : [],
    focusKeyword: row.focus_keyword || row.focusKeyword || '',
    secondaryKeywords: secondary,
    metaTitle: row.meta_title || row.metaTitle || '',
    metaDescription: row.meta_description || row.metaDescription || '',
    canonicalUrl: row.canonical_url || row.canonicalUrl || '',
    ogTitle: row.og_title || row.ogTitle || '',
    ogDescription: row.og_description || row.ogDescription || '',
    ogImageUrl: row.og_image_url || row.ogImageUrl || '',
    robotsIndex: row.robots_index !== false && row.robotsIndex !== false,
    robotsFollow: row.robots_follow !== false && row.robotsFollow !== false,
    schemaType: row.schema_type || row.schemaType || 'BlogPosting',
    status: row.status || 'DRAFT',
    reviewedByDepartment: row.reviewer_department || row.reviewedByDepartment || '',
    reviewedByName: row.reviewer_name || row.reviewedByName || '',
    reviewedByHospital: row.reviewer_hospital || row.reviewedByHospital || '',
    reviewedByAddress: row.reviewer_address || row.reviewedByAddress || '',
    reviewedByPhone: row.reviewer_phone || row.reviewedByPhone || '',
    reviewedByWebsite: row.reviewer_website || row.reviewedByWebsite || '',
    rejectionComment: row.rejection_comment || '',
    heroBadge: row.hero_json?.badge || row.heroBadge || '',
    heroHeading: row.hero_json?.heading || row.heroHeading || '',
    heroCtaLabel: row.hero_json?.ctaLabel || row.heroCtaLabel || '',
    heroCtaHref: row.hero_json?.ctaHref || row.heroCtaHref || '',
    faqs: Array.isArray(row.faqs_json) ? row.faqs_json : Array.isArray(row.faqs) ? row.faqs : [],
    relatedContent: Array.isArray(row.related_content_json) ? row.related_content_json : Array.isArray(row.relatedContent) ? row.relatedContent : [],
    schemaJson: row.schema_json || row.schemaJson || '',
  };
}

function dateOrNull(value) {
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isNaN(time) ? null : new Date(time).toISOString();
}

function values(data) {
  const editor = blogToEditor(data);
  return [
    editor.externalId || null, editor.slug, editor.title, editor.subtitle || null, editor.excerpt || null,
    editor.category, editor.author, dateOrNull(editor.publishDate),
    editor.readTime || null, editor.featuredImageUrl, editor.featuredImageAlt || null, editor.content || '',
    editor.introduction || null, editor.tags, editor.metaTitle || null, editor.metaDescription || null,
    [editor.focusKeyword, ...editor.secondaryKeywords].filter(Boolean).join(', '), editor.canonicalUrl || null,
    editor.ogTitle || null, editor.ogDescription || null, editor.ogImageUrl || null, editor.robotsIndex,
    editor.robotsFollow, editor.schemaType || 'BlogPosting', editor.focusKeyword || null,
    editor.secondaryKeywords.join(', '), JSON.stringify(editor.sections || []),
    editor.sections?.length ? 'blocks' : (editor.content ? 'markdown' : 'blocks'),
    editor.reviewedByDepartment || null, editor.reviewedByName || null, editor.reviewedByHospital || null,
    editor.reviewedByAddress || null, editor.reviewedByPhone || null, editor.reviewedByWebsite || null,
    JSON.stringify({ badge: editor.heroBadge || '', heading: editor.heroHeading || '', ctaLabel: editor.heroCtaLabel || '', ctaHref: editor.heroCtaHref || '' }),
    JSON.stringify(editor.faqs || []), JSON.stringify(editor.relatedContent || []),
    editor.schemaJson ? JSON.stringify(typeof editor.schemaJson === 'string' ? JSON.parse(editor.schemaJson) : editor.schemaJson) : null,
  ];
}

const COLUMNS = `external_id, slug, title, subtitle, excerpt, category, author_name, publish_date, read_time,
  cover_image, featured_image_alt, content, introduction, tags, meta_title, meta_description, meta_keywords,
  canonical_url, og_title, og_description, og_image_url, robots_index, robots_follow, schema_type, focus_keyword,
  secondary_keywords, sections_json, render_source, reviewer_department, reviewer_name, reviewer_hospital,
  reviewer_address, reviewer_phone, reviewer_website, hero_json, faqs_json, related_content_json, schema_json`;

export async function replaceSections(client, blogId, sections = []) {
  await client.query('DELETE FROM blog_sections WHERE blog_id = $1', [blogId]);
  for (let index = 0; index < sections.length; index += 1) {
    const inserted = await client.query(
      'INSERT INTO blog_sections (blog_id, heading, sort_order) VALUES ($1, $2, $3) RETURNING id',
      [blogId, sections[index].heading || '', index]
    );
    const blocks = sections[index].content || [];
    for (let blockIndex = 0; blockIndex < blocks.length; blockIndex += 1) {
      const block = blocks[blockIndex];
      await client.query(
        'INSERT INTO blog_content_blocks (section_id, block_type, content_json, sort_order) VALUES ($1, $2, $3::jsonb, $4)',
        [inserted.rows[0].id, block.type, JSON.stringify(block), blockIndex]
      );
    }
  }
}

export async function insertBlogDraft(client, data, actorId, importId = null) {
  const columnCount = values(data).length;
  const placeholders = Array.from({ length: columnCount }, (_, i) => `$${i + 1}`).join(', ');
  const result = await client.query(
    `INSERT INTO blogs (${COLUMNS}, status, is_published, created_by_staff, import_id, created_at, updated_at)
     VALUES (${placeholders}, 'DRAFT', FALSE, $${columnCount + 1}, $${columnCount + 2}, NOW(), NOW())
     RETURNING id, slug, status`,
    [...values(data), actorId, importId]
  );
  await replaceSections(client, result.rows[0].id, data.sections || []);
  return { ...result.rows[0], kind: 'blog' };
}

export async function updateBlogDraft(client, blogId, data, actorId) {
  const current = await client.query('SELECT id, status FROM blogs WHERE id = $1 FOR UPDATE', [blogId]);
  const blog = current.rows[0];
  if (!blog) throw httpError('Blog not found.', 404);
  if (blog.status === 'PUBLISHED' || blog.status === 'SCHEDULED') {
    return saveBlogVersion(client, blogId, data, actorId, null);
  }
  const stored = values(data);
  const assignments = COLUMNS.split(',').map((column, index) => `${column.trim()} = $${index + 1}`);
  await client.query(
    `UPDATE blogs SET ${assignments.join(', ')}, status = 'DRAFT', is_published = FALSE, updated_at = NOW()
      WHERE id = $${stored.length + 1}`,
    [...stored, blogId]
  );
  await replaceSections(client, blogId, data.sections || []);
  return { id: blogId, slug: data.slug, status: 'DRAFT', kind: 'blog' };
}

export async function saveBlogVersion(client, blogId, data, actorId, importId = null) {
  const next = await client.query('SELECT COALESCE(MAX(version_number), 0) + 1 AS version_number FROM blog_versions WHERE blog_id = $1', [blogId]);
  const inserted = await client.query(
    `INSERT INTO blog_versions (blog_id, version_number, snapshot_json, status, created_by_staff, import_id)
     VALUES ($1, $2, $3::jsonb, 'DRAFT', $4, $5) RETURNING id, blog_id`,
    [blogId, next.rows[0].version_number, JSON.stringify(blogToEditor(data)), actorId, importId]
  );
  return { id: blogId, versionId: inserted.rows[0].id, slug: data.slug, status: 'DRAFT', kind: 'blog-version' };
}

async function archiveCurrent(client, blog, adminId) {
  const next = await client.query('SELECT COALESCE(MAX(version_number), 0) + 1 AS version_number FROM blog_versions WHERE blog_id = $1', [blog.id]);
  await client.query(
    `INSERT INTO blog_versions (blog_id, version_number, snapshot_json, status, created_by_admin)
     VALUES ($1, $2, $3::jsonb, 'ARCHIVED', $4)`,
    [blog.id, next.rows[0].version_number, JSON.stringify(blogToEditor(blog)), adminId]
  );
}

export async function upsertPublishedSeo(client, blog, adminId = null) {
  const fields = seoFieldsFromBlog(blogToEditor(blog));
  await client.query(
    `INSERT INTO seo_records (entity_type, entity_id, live_fields, page_path, approved_by, published_at, updated_at)
     VALUES ('BLOG', $1, $2::jsonb, $3, $4, NOW(), NOW())
     ON CONFLICT (entity_type, entity_id) DO UPDATE
       SET live_fields = EXCLUDED.live_fields, page_path = EXCLUDED.page_path,
           approved_by = EXCLUDED.approved_by, published_at = NOW(), updated_at = NOW()`,
    [String(blog.id), JSON.stringify(fields), `/blog/${blog.slug}`, adminId]
  );
}

export async function publishBlog(client, blogId, adminId) {
  const current = await client.query('SELECT * FROM blogs WHERE id = $1 FOR UPDATE', [blogId]);
  const blog = current.rows[0];
  if (!blog) throw httpError('Blog not found.', 404);
  const version = await client.query(
    `SELECT * FROM blog_versions WHERE blog_id = $1 AND status IN ('DRAFT', 'PENDING_APPROVAL', 'APPROVED')
      ORDER BY version_number DESC LIMIT 1 FOR UPDATE`,
    [blogId]
  );
  const source = version.rows[0] ? { ...version.rows[0].snapshot_json, id: blogId } : blog;
  if (blog.status === 'PUBLISHED' && version.rows[0]) await archiveCurrent(client, blog, adminId);
  const stored = values(blogToEditor(source));
  const assignments = COLUMNS.split(',').map((column, index) => `${column.trim()} = $${index + 1}`);
  const updated = await client.query(
    `UPDATE blogs SET ${assignments.join(', ')}, status = 'PUBLISHED', is_published = TRUE,
            published_at = NOW(), published_by = $${stored.length + 1}, approved_by = $${stored.length + 1},
            approved_at = COALESCE(approved_at, NOW()), updated_at = NOW()
      WHERE id = $${stored.length + 2} RETURNING *`,
    [...stored, adminId, blogId]
  );
  await replaceSections(client, blogId, blogToEditor(source).sections || []);
  if (version.rows[0]) await client.query(`UPDATE blog_versions SET status = 'PUBLISHED' WHERE id = $1`, [version.rows[0].id]);
  await upsertPublishedSeo(client, updated.rows[0], adminId);
  return updated.rows[0];
}

export async function reviewBlog(client, blogId, action, admin, body = {}) {
  const current = await client.query('SELECT * FROM blogs WHERE id = $1 FOR UPDATE', [blogId]);
  const blog = current.rows[0];
  if (!blog) throw httpError('Blog not found.', 404);
  const versionResult = await client.query(
    `SELECT * FROM blog_versions WHERE blog_id = $1 AND status IN ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'CHANGES_REQUESTED')
      ORDER BY version_number DESC LIMIT 1 FOR UPDATE`,
    [blogId]
  );
  const version = versionResult.rows[0];
  const comment = String(body.comment || body.reason || '').trim();
  if (action === 'APPROVE') {
    if (version) await client.query(`UPDATE blog_versions SET status = 'APPROVED' WHERE id = $1`, [version.id]);
    else if (['PENDING_APPROVAL', 'DRAFT', 'CHANGES_REQUESTED'].includes(blog.status)) await client.query(`UPDATE blogs SET status = 'APPROVED', approved_by = $2, approved_at = NOW(), updated_at = NOW() WHERE id = $1`, [blogId, admin.id]);
    else throw httpError('There is no draft waiting for approval.', 409);
    return { id: blogId, status: 'APPROVED', slug: blog.slug };
  }
  if (action === 'REJECT' || action === 'REQUEST_CHANGES') {
    if (!comment) throw httpError('A rejection comment is required.', 400);
    if (!version && blog.status === 'PUBLISHED') throw httpError('There is no draft version to send back.', 409);
    if (version) await client.query(`UPDATE blog_versions SET status = 'CHANGES_REQUESTED', change_comment = $2 WHERE id = $1`, [version.id, comment]);
    if (blog.status !== 'PUBLISHED') await client.query(`UPDATE blogs SET status = 'CHANGES_REQUESTED', rejection_comment = $2, updated_at = NOW() WHERE id = $1`, [blogId, comment]);
    else await client.query(`UPDATE blogs SET rejection_comment = $2, updated_at = NOW() WHERE id = $1`, [blogId, comment]);
    return { id: blogId, status: 'CHANGES_REQUESTED', slug: blog.slug };
  }
  if (action === 'PUBLISH') {
    const published = await publishBlog(client, blogId, admin.id);
    return { id: blogId, status: 'PUBLISHED', slug: published.slug };
  }
  if (action === 'SCHEDULE') {
    const when = Date.parse(body.publishDate || body.scheduleAt || '');
    if (!when || when <= Date.now()) throw httpError('Choose a future publish date.', 400);
    if (blog.status === 'PUBLISHED') throw httpError('Unpublish the current article before scheduling a replacement.', 409);
    await client.query(`UPDATE blogs SET status = 'SCHEDULED', publish_date = $2, is_published = FALSE, updated_at = NOW() WHERE id = $1`, [blogId, new Date(when).toISOString()]);
    return { id: blogId, status: 'SCHEDULED', slug: blog.slug };
  }
  if (action === 'UNPUBLISH' || action === 'ARCHIVE') {
    if (blog.status === 'PUBLISHED') await archiveCurrent(client, blog, admin.id);
    await client.query(`UPDATE blogs SET status = 'ARCHIVED', is_published = FALSE, updated_at = NOW() WHERE id = $1`, [blogId]);
    return { id: blogId, status: 'ARCHIVED', slug: blog.slug };
  }
  if (action === 'RESTORE') {
    const versionId = Number(body.versionId);
    const stored = await client.query('SELECT * FROM blog_versions WHERE id = $1 AND blog_id = $2', [versionId, blogId]);
    if (!stored.rows[0]) throw httpError('Published version not found.', 404);
    if (blog.status === 'PUBLISHED') await archiveCurrent(client, blog, admin.id);
    const source = { ...stored.rows[0].snapshot_json, id: blogId };
    const storedValues = values(blogToEditor(source));
    const assignments = COLUMNS.split(',').map((column, index) => `${column.trim()} = $${index + 1}`);
    const updated = await client.query(
      `UPDATE blogs SET ${assignments.join(', ')}, status = 'PUBLISHED', is_published = TRUE, published_at = NOW(), published_by = $${storedValues.length + 1}, updated_at = NOW()
        WHERE id = $${storedValues.length + 2} RETURNING *`,
      [...storedValues, admin.id, blogId]
    );
    await replaceSections(client, blogId, blogToEditor(source).sections || []);
    await upsertPublishedSeo(client, updated.rows[0], admin.id);
    return { id: blogId, status: 'PUBLISHED', slug: updated.rows[0].slug };
  }
  throw httpError('Invalid review action.', 400);
}
