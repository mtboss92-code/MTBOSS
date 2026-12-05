import assert from 'node:assert/strict';
import pool from '../src/lib/db.js';
import { validateBlogDraftRecord } from '../src/lib/content-import.js';
import { insertBlogDraft, updateBlogDraft } from '../src/lib/blog-records.js';

const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const slug = `codex-blog-save-smoke-${suffix}`;
const actorResult = await pool.query(`SELECT id, full_name FROM seo_staff WHERE status = 'ACTIVE' AND deleted_at IS NULL ORDER BY id LIMIT 1`);
const actor = actorResult.rows[0];
if (!actor) throw new Error('No active SEO staff account is available for the database save smoke test.');

let createdId;
try {
  const validated = validateBlogDraftRecord({ title: 'Codex Blog Save Smoke Test', slug, sections: [{ id: 'section-1', heading: 'Smoke test', headingLevel: 2, anchor: 'smoke-test', layout: 'standard', content: [{ type: 'paragraph', text: 'Temporary database verification record.' }] }] }, { defaultAuthor: actor.full_name });
  assert.equal(validated.errors.length, 0);
  const createClient = await pool.connect();
  try {
    await createClient.query('BEGIN');
    const created = await insertBlogDraft(createClient, validated.data, actor.id, null);
    createdId = created.id;
    await createClient.query('COMMIT');
  } finally { createClient.release(); }

  const stored = await pool.query('SELECT id, slug, title, status, sections_json, author_name, category FROM blogs WHERE id = $1', [createdId]);
  assert.equal(stored.rows[0]?.slug, slug);
  assert.equal(stored.rows[0]?.status, 'DRAFT');
  assert.equal(stored.rows[0]?.author_name, actor.full_name);
  assert.equal(stored.rows[0]?.category, 'Uncategorized');
  assert.equal(stored.rows[0]?.sections_json?.[0]?.heading, 'Smoke test');

  const updateClient = await pool.connect();
  try {
    await updateClient.query('BEGIN');
    await updateBlogDraft(updateClient, createdId, { ...validated.data, title: 'Codex Blog Save Smoke Test Updated' }, actor.id);
    await updateClient.query('COMMIT');
  } finally { updateClient.release(); }
  const updated = await pool.query('SELECT title FROM blogs WHERE id = $1', [createdId]);
  assert.equal(updated.rows[0]?.title, 'Codex Blog Save Smoke Test Updated');
  console.log(JSON.stringify({ success: true, createdId, slug, createVerified: true, updateVerified: true }));
} finally {
  if (createdId) {
    await pool.query('DELETE FROM blogs WHERE id = $1 AND slug = $2', [createdId, slug]);
    const cleanup = await pool.query('SELECT COUNT(*)::int AS count FROM blogs WHERE id = $1 OR slug = $2', [createdId, slug]);
    assert.equal(cleanup.rows[0].count, 0);
  }
  await pool.end();
}
