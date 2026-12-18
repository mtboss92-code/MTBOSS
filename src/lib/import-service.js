import pool from './db';
import { validateImportRecord } from './content-import.js';
import { ownedSeoRecord } from './seo-page-access.js';

export function presentRow(row) {
  const data = row.normalized_data_json || {};
  return {
    id: row.id,
    rowNumber: row.row_number,
    title: data.title || data.pageName || data.keyword || data.sourcePath || data.entitySlug || data.matchedLabel || '',
    slug: data.slug || data.entitySlug || data.pagePath || data.sourcePath || '',
    category: data.category || data.entityType || '',
    author: data.author || '',
    publishDate: data.publishDate || '',
    seoScore: data.seoScore ?? null,
    seoLabel: data.seoLabel || '',
    status: row.status,
    errors: row.validation_errors_json || [],
    warnings: row.validation_warnings_json || [],
    included: row.included,
    conflictAction: row.conflict_action || '',
    existingStatus: data.existingStatus || '',
    normalized: data,
  };
}

export async function loadSeoCatalog(db, actorId) {
  const items = [];
  const blogs = await db.query('SELECT id::text AS id, slug, title FROM blogs');
  for (const row of blogs.rows) items.push({ entityType: 'BLOG', id: row.id, slug: row.slug, path: `/blog/${row.slug}`, title: row.title });
  try {
    const products = await db.query(`SELECT id::text AS id, COALESCE(product_url_slug, '') AS slug, name AS title FROM supplier_materials WHERE COALESCE(is_deleted, FALSE) = FALSE LIMIT 1000`);
    for (const row of products.rows) items.push({ entityType: 'PRODUCT', id: row.id, slug: row.slug, path: row.slug ? `/product/${row.slug}` : '', title: row.title });
  } catch { /* product catalogue is not available in every environment */ }
  try {
    const services = await db.query(`SELECT id::text AS id, COALESCE(slug, '') AS slug, title FROM primary_services LIMIT 1000`);
    for (const row of services.rows) items.push({ entityType: 'SERVICE', id: row.id, slug: row.slug, path: row.slug ? `/Services/${row.slug}` : '', title: row.title });
  } catch { /* service catalogue is not available in every environment */ }
  try {
    const pages = await db.query(
      `SELECT entity_id, page_path, live_fields FROM seo_records r WHERE entity_type = 'PAGE' AND ${ownedSeoRecord('$1')}`, [actorId]
    );
    for (const row of pages.rows) items.push({ entityType: 'PAGE', id: row.entity_id, slug: row.entity_id, path: row.page_path || row.entity_id, title: row.live_fields?.label || '' });
  } catch { /* SEO records are created by the SEO migration */ }
  return items;
}

async function validationContext(type, actorId) {
  if (type === 'blog') {
    const existing = await pool.query('SELECT id, slug, LOWER(title) AS title_key, status, is_published FROM blogs');
    return {
      existingBySlug: new Map(existing.rows.map((row) => [row.slug, row])),
      existingTitles: new Set(existing.rows.map((row) => row.title_key)),
    };
  }
  if (type === 'seo') return { catalog: await loadSeoCatalog(pool, actorId) };
  if (type === 'redirect') {
    const existing = await pool.query('SELECT source_path, is_active, approval_status FROM seo_redirects');
    return { existingBySource: new Map(existing.rows.map((row) => [row.source_path, row])) };
  }
  return {};
}

function annotate(outcome) {
  return { ...outcome.data, seoScore: outcome.seo.score, seoLabel: outcome.seo.label, existingStatus: outcome.data.existingStatus || '' };
}

export async function createImportPreview({ type, filename, records, actorId }) {
  const base = await validationContext(type, actorId);
  const batchSlugs = new Set();
  const batchTitles = new Set();
  const batchIds = new Set();
  const outcomes = records.map((record) => validateImportRecord(type, record, { ...base, batchSlugs, batchTitles, batchIds }));
  const counts = {
    total: outcomes.length,
    valid: outcomes.filter((item) => item.status === 'valid').length,
    warning: outcomes.filter((item) => item.status === 'warning').length,
    invalid: outcomes.filter((item) => item.status === 'invalid').length,
  };
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const header = await client.query(
      `INSERT INTO content_imports (import_type, original_filename, total_rows, valid_rows, warning_rows, invalid_rows, status, uploaded_by)
       VALUES ($1, $2, $3, $4, $5, $6, 'PREVIEW', $7) RETURNING *`,
      [type, filename, counts.total, counts.valid, counts.warning, counts.invalid, actorId]
    );
    const rows = [];
    for (let index = 0; index < outcomes.length; index += 1) {
      const outcome = outcomes[index];
      const saved = await client.query(
        `INSERT INTO content_import_rows (
           import_id, row_number, raw_data_json, normalized_data_json, validation_errors_json, validation_warnings_json, status, included, conflict_action
         ) VALUES ($1, $2, $3::jsonb, $4::jsonb, $5::jsonb, $6::jsonb, $7, $8, $9) RETURNING *`,
        [header.rows[0].id, index + 2, JSON.stringify(records[index]), JSON.stringify(annotate(outcome)), JSON.stringify(outcome.errors), JSON.stringify(outcome.warnings), outcome.status, outcome.included, outcome.data.conflictAction || null]
      );
      rows.push(presentRow(saved.rows[0]));
    }
    await client.query('COMMIT');
    return { import: header.rows[0], rows };
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch { /* ignore rollback failure */ }
    throw error;
  } finally {
    client.release();
  }
}

export async function updateImportPreview({ importId, actorId, rows = [] }) {
  const header = await pool.query('SELECT * FROM content_imports WHERE id = $1 AND uploaded_by = $2', [importId, actorId]);
  if (!header.rows[0]) return null;
  const current = await pool.query('SELECT * FROM content_import_rows WHERE import_id = $1 ORDER BY row_number', [importId]);
  const updates = new Map(rows.map((row) => [Number(row.id), row]));
  const base = await validationContext(header.rows[0].import_type, actorId);
  const batchSlugs = new Set();
  const batchTitles = new Set();
  const batchIds = new Set();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const savedRows = [];
    for (const row of current.rows) {
      const update = updates.get(Number(row.id));
      const input = { ...(update?.data || row.normalized_data_json || {}), conflictAction: update?.conflictAction ?? row.conflict_action ?? '' };
      const outcome = validateImportRecord(header.rows[0].import_type, input, { ...base, batchSlugs, batchTitles, batchIds, conflictAction: input.conflictAction });
      const included = update?.included == null ? outcome.included : Boolean(update.included) && outcome.status !== 'invalid';
      const status = outcome.status === 'excluded' ? 'excluded' : outcome.status;
      const saved = await client.query(
        `UPDATE content_import_rows
            SET normalized_data_json = $2::jsonb, validation_errors_json = $3::jsonb, validation_warnings_json = $4::jsonb,
                status = $5, included = $6, conflict_action = $7
          WHERE id = $1 RETURNING *`,
        [row.id, JSON.stringify(annotate(outcome)), JSON.stringify(outcome.errors), JSON.stringify(outcome.warnings), status, included, input.conflictAction || null]
      );
      savedRows.push(presentRow(saved.rows[0]));
    }
    const counts = {
      valid: savedRows.filter((row) => row.status === 'valid').length,
      warning: savedRows.filter((row) => row.status === 'warning').length,
      invalid: savedRows.filter((row) => row.status === 'invalid').length,
    };
    await client.query('UPDATE content_imports SET valid_rows = $2, warning_rows = $3, invalid_rows = $4 WHERE id = $1', [importId, counts.valid, counts.warning, counts.invalid]);
    await client.query('COMMIT');
    return { import: { ...header.rows[0], ...counts }, rows: savedRows };
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch { /* ignore rollback failure */ }
    throw error;
  } finally {
    client.release();
  }
}

export function presentImport(header, rows) {
  return {
    id: header.id,
    importType: header.import_type,
    filename: header.original_filename,
    totalRows: header.total_rows,
    validRows: header.valid_rows,
    warningRows: header.warning_rows,
    invalidRows: header.invalid_rows,
    importedRows: header.imported_rows,
    status: header.status,
    createdAt: header.created_at,
    rows,
  };
}
