import { validateImportRecord } from './content-import.js';
import { ownedSeoRecord } from './seo-page-access.js';
import { insertBlogDraft, saveBlogVersion, updateBlogDraft } from './blog-records.js';

function httpError(message, status = 400) {
  return Object.assign(new Error(message), { status });
}

export async function withTransaction(client, work) {
  await client.query('BEGIN');
  try {
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch { /* the connection may already be closed */ }
    throw error;
  }
}

async function seoFields(data) {
  return {
    seoTitle: data.metaTitle || '',
    metaDescription: data.metaDescription || '',
    focusKeyword: data.focusKeyword || '',
    secondaryKeywords: data.secondaryKeywords || [],
    slug: data.entitySlug || '',
    canonicalUrl: data.canonicalUrl || '',
    openGraphTitle: data.ogTitle || '',
    openGraphDescription: data.ogDescription || '',
    openGraphImage: data.ogImageUrl || '',
    robotsIndex: data.robotsIndex !== false,
    robotsFollow: data.robotsFollow !== false,
    schema: data.structuredDataJson || data.schemaType || '',
    label: data.matchedLabel || data.pageName || data.entitySlug || data.entityId || '',
  };
}

async function writeSeoDraft(client, data, actorId) {
  if (!data.matchedEntityId) throw httpError('The SEO row is not matched to an existing record.');
  const existing = await client.query(
    `SELECT r.id FROM seo_records r WHERE r.entity_type = $1 AND r.entity_id = $2 AND ${ownedSeoRecord('$3')} FOR UPDATE`,
    [data.entityType, String(data.matchedEntityId), actorId]
  );
  let recordId = existing.rows[0]?.id;
  if (!recordId && data.entityType === 'PAGE') throw httpError('SEO page not found.', 404);
  if (!recordId) {
    const inserted = await client.query(
      `INSERT INTO seo_records (entity_type, entity_id, live_fields, page_path, created_by, updated_by)
       VALUES ($1, $2, '{}'::jsonb, $3, $4, $4) RETURNING id`,
      [data.entityType, String(data.matchedEntityId), data.pagePath || null, actorId]
    );
    recordId = inserted.rows[0].id;
  } else if (data.pagePath) {
    await client.query('UPDATE seo_records SET page_path = COALESCE(page_path, $2) WHERE id = $1', [recordId, data.pagePath]);
  }
  const fields = JSON.stringify(await seoFields(data));
  const open = await client.query(
    `SELECT id FROM seo_changes WHERE seo_record_id = $1 AND created_by = $2 AND status IN ('DRAFT', 'REJECTED')
      ORDER BY updated_at DESC LIMIT 1`,
    [recordId, actorId]
  );
  const saved = open.rows[0]
    ? await client.query(
      `UPDATE seo_changes SET proposed_fields = $2::jsonb, status = 'DRAFT', rejection_comment = NULL, updated_by = $3, updated_at = NOW()
        WHERE id = $1 RETURNING id`,
      [open.rows[0].id, fields, actorId]
    )
    : await client.query(
      `INSERT INTO seo_changes (seo_record_id, proposed_fields, status, created_by, updated_by)
       VALUES ($1, $2::jsonb, 'DRAFT', $3, $3) RETURNING id`,
      [recordId, fields, actorId]
    );
  return { id: saved.rows[0].id, kind: 'seo-change', slug: data.entitySlug || data.pagePath || data.matchedEntityId };
}

async function writeKeyword(client, data, actorId, importId) {
  const entityId = data.entityId || data.entitySlug || '';
  const existing = await client.query(
    `SELECT id, status FROM seo_keywords
      WHERE LOWER(keyword) = LOWER($1) AND COALESCE(entity_type, '') = COALESCE($2, '')
        AND COALESCE(entity_id, '') = COALESCE($3, '') AND COALESCE(page_path, '') = COALESCE($4, '')
      LIMIT 1 FOR UPDATE`,
    [data.keyword, data.entityType || '', entityId, data.pagePath || '']
  );
  if (existing.rows[0]?.status === 'PUBLISHED') throw httpError(`Published keyword "${data.keyword}" was not overwritten.`);
  if (existing.rows[0]) {
    await client.query(
      `UPDATE seo_keywords SET intent = $2, is_focus = $3, status = 'DRAFT', import_id = $4, updated_at = NOW() WHERE id = $1`,
      [existing.rows[0].id, data.intent || null, Boolean(data.isFocus), importId]
    );
    return { id: existing.rows[0].id, kind: 'keyword', slug: data.keyword };
  }
  const inserted = await client.query(
    `INSERT INTO seo_keywords (keyword, entity_type, entity_id, page_path, intent, is_focus, status, created_by, import_id)
     VALUES ($1, $2, $3, $4, $5, $6, 'DRAFT', $7, $8) RETURNING id`,
    [data.keyword, data.entityType || null, entityId || null, data.pagePath || null, data.intent || null, Boolean(data.isFocus), actorId, importId]
  );
  return { id: inserted.rows[0].id, kind: 'keyword', slug: data.keyword };
}

async function writeRedirect(client, data, actorId, importId) {
  const existing = await client.query('SELECT id, is_active, approval_status FROM seo_redirects WHERE source_path = $1 FOR UPDATE', [data.sourcePath]);
  if (existing.rows[0] && (existing.rows[0].is_active || existing.rows[0].approval_status === 'PUBLISHED')) {
    throw httpError(`Published redirect ${data.sourcePath} was not overwritten.`);
  }
  if (existing.rows[0]) {
    await client.query(
      `UPDATE seo_redirects SET destination_path = $2, status_code = $3, is_active = FALSE, approval_status = 'DRAFT',
              updated_by = $4, import_id = $5, updated_at = NOW() WHERE id = $1`,
      [existing.rows[0].id, data.destinationPath, data.statusCode, actorId, importId]
    );
    return { id: existing.rows[0].id, kind: 'redirect', slug: data.sourcePath };
  }
  const inserted = await client.query(
    `INSERT INTO seo_redirects (source_path, destination_path, status_code, is_active, approval_status, created_by, updated_by, import_id)
     VALUES ($1, $2, $3, FALSE, 'DRAFT', $4, $4, $5) RETURNING id`,
    [data.sourcePath, data.destinationPath, data.statusCode, actorId, importId]
  );
  return { id: inserted.rows[0].id, kind: 'redirect', slug: data.sourcePath };
}

export async function commitContentImport(client, { importId, actorId, mode = 'selected', rowIds = [] }) {
  return withTransaction(client, async () => {
    const header = await client.query('SELECT * FROM content_imports WHERE id = $1 FOR UPDATE', [importId]);
    const batch = header.rows[0];
    if (!batch) throw httpError('Import batch was not found.', 404);
    if (Number(batch.uploaded_by) !== Number(actorId)) throw httpError('You can only commit an import you uploaded.', 403);
    const loaded = await client.query('SELECT * FROM content_import_rows WHERE import_id = $1 ORDER BY row_number FOR UPDATE', [importId]);
    const wanted = new Set(rowIds.map(Number));
    const chosen = loaded.rows.filter((row) => {
      if (!row.included || row.status === 'excluded' || row.status === 'invalid') return false;
      if (mode === 'valid') return row.status === 'valid';
      return wanted.has(Number(row.id));
    });
    if (!chosen.length) throw httpError('No included rows were selected.', 400);
    const existingBlogs = batch.import_type === 'blog'
      ? (await client.query('SELECT id, slug, LOWER(title) AS title_key, status, is_published FROM blogs')).rows
      : [];
    const existingBySlug = new Map(existingBlogs.map((blog) => [blog.slug, blog]));
    const existingTitles = new Set(existingBlogs.map((blog) => blog.title_key));
    const batchSlugs = new Set();
    const batchTitles = new Set();
    const batchIds = new Set();
    const imported = [];
    for (const row of chosen) {
      const input = { ...(row.normalized_data_json || {}), conflictAction: row.conflict_action || row.normalized_data_json?.conflictAction || '' };
      const validated = validateImportRecord(batch.import_type, input, {
        existingBySlug, existingTitles, batchSlugs, batchTitles, batchIds, conflictAction: input.conflictAction,
        catalog: input.matchedEntityId ? [{ entityType: input.entityType, id: String(input.matchedEntityId), slug: input.entitySlug, path: input.pagePath, title: input.matchedLabel }] : undefined,
      });
      if (validated.errors.length) throw httpError(`Row ${row.row_number}: ${validated.errors[0]}`);
      let saved;
      if (batch.import_type === 'blog') {
        const data = validated.data;
        if (data.externalId) {
          const clash = await client.query('SELECT slug FROM blogs WHERE external_id = $1 AND slug <> $2 LIMIT 1', [data.externalId, data.slug]);
          if (clash.rows[0]) throw httpError(`Row ${row.row_number}: externalId is already used by ${clash.rows[0].slug}.`);
        }
        const existing = existingBySlug.get(data.slug);
        if (!existing) saved = await insertBlogDraft(client, data, actorId, importId);
        else if (data.conflictAction === 'skip') continue;
        else if (existing.status === 'PUBLISHED' || existing.status === 'SCHEDULED') {
          if (data.conflictAction !== 'new_version') throw httpError(`Row ${row.row_number}: published records are not overwritten.`);
          saved = await saveBlogVersion(client, existing.id, data, actorId, importId);
        } else if (data.conflictAction === 'new_version') saved = await saveBlogVersion(client, existing.id, data, actorId, importId);
        else saved = await updateBlogDraft(client, existing.id, data, actorId);
        existingBySlug.set(data.slug, { id: saved.id, slug: data.slug, status: saved.kind === 'blog-version' ? existing?.status || 'DRAFT' : 'DRAFT', title_key: data.title.toLowerCase() });
      } else if (batch.import_type === 'seo') saved = await writeSeoDraft(client, validated.data, actorId);
      else if (batch.import_type === 'keyword') saved = await writeKeyword(client, validated.data, actorId, importId);
      else if (batch.import_type === 'redirect') saved = await writeRedirect(client, validated.data, actorId, importId);
      else throw httpError('Unsupported import type.');
      await client.query(
        `UPDATE content_import_rows SET status = 'imported', target_entity_id = $2, target_kind = $3, normalized_data_json = $4::jsonb WHERE id = $1`,
        [row.id, String(saved.id), saved.kind, JSON.stringify(validated.data)]
      );
      imported.push(saved);
    }
    await client.query(
      `UPDATE content_imports SET imported_rows = imported_rows + $2, status = 'IMPORTED', completed_at = NOW() WHERE id = $1`,
      [importId, imported.length]
    );
    return { imported };
  });
}

export async function submitContentImport(client, { importId, actorId }) {
  return withTransaction(client, async () => {
    const header = await client.query('SELECT * FROM content_imports WHERE id = $1 FOR UPDATE', [importId]);
    if (!header.rows[0]) throw httpError('Import batch was not found.', 404);
    if (Number(header.rows[0].uploaded_by) !== Number(actorId)) throw httpError('You can only submit an import you uploaded.', 403);
    const blogs = await client.query(
      `UPDATE blogs SET status = 'PUBLISHED', is_published = TRUE, published_at = NOW(), published_by = $2, approved_by = COALESCE(approved_by, $2), approved_at = COALESCE(approved_at, NOW()), updated_at = NOW()
        WHERE import_id = $1 AND created_by_staff = $2 AND status IN ('DRAFT', 'CHANGES_REQUESTED', 'APPROVED')
        RETURNING id, slug`,
      [importId, actorId]
    );
    const versions = await client.query(
      `UPDATE blog_versions SET status = 'PUBLISHED'
        WHERE import_id = $1 AND created_by_staff = $2 AND status IN ('DRAFT', 'CHANGES_REQUESTED', 'APPROVED')
        RETURNING id, blog_id`,
      [importId, actorId]
    );
    const changes = await client.query(
      `UPDATE seo_changes c SET status = 'PUBLISHED', published_at = NOW(), updated_at = NOW()
         FROM seo_records r
        WHERE r.id = c.seo_record_id AND c.created_by = $1 AND c.status IN ('DRAFT', 'REJECTED')
          AND ${ownedSeoRecord('$1')}
          AND c.id::text IN (SELECT target_entity_id FROM content_import_rows WHERE import_id = $2 AND target_kind = 'seo-change')
        RETURNING c.id`,
      [actorId, importId]
    );
    const keywords = await client.query(
      `UPDATE seo_keywords SET status = 'PUBLISHED', updated_at = NOW()
        WHERE import_id = $1 AND created_by = $2 AND status = 'DRAFT' RETURNING id`,
      [importId, actorId]
    );
    const redirects = await client.query(
      `UPDATE seo_redirects SET approval_status = 'APPROVED', is_active = TRUE, updated_at = NOW()
        WHERE import_id = $1 AND created_by = $2 AND approval_status = 'DRAFT' AND is_active = FALSE RETURNING id`,
      [importId, actorId]
    );
    const submitted = blogs.rowCount + versions.rowCount + changes.rowCount + keywords.rowCount + redirects.rowCount;
    if (!submitted) throw httpError('There are no drafts from this import to submit.', 409);
    return { submitted, slugs: blogs.rows.map((row) => row.slug) };
  });
}
