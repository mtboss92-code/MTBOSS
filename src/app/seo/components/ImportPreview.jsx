'use client';

import { useState } from 'react';
import BlogEditor from './BlogEditor';
import BlogArticle from '@/app/blog/BlogArticle';

const STATUS_CLASS = { valid: 'seo-status-valid', warning: 'seo-status-warning', invalid: 'seo-status-invalid', excluded: 'seo-status-warning', imported: 'seo-status-valid' };

function articleFrom(data = {}) {
  return {
    ...data,
    author_name: data.author,
    cover_image: data.featuredImageUrl,
    featured_image_alt: data.featuredImageAlt,
    read_time: data.readTime,
    publish_date: data.publishDate,
    sections_json: data.sections || [],
    render_source: data.sections?.length ? 'blocks' : 'markdown',
    content: data.content || '',
    tags: data.tags || [],
    reviewer_name: data.reviewedByName,
  };
}

export default function ImportPreview({ importType = 'blog', onComplete }) {
  const [batch, setBatch] = useState(null);
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);

  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBusy(true); setMessage('');
    const body = new FormData();
    body.append('file', file);
    const response = await fetch(`/api/seo/imports?type=${importType}`, { method: 'POST', body });
    const json = await response.json();
    setBusy(false);
    if (!response.ok) return setMessage(json.error || 'Upload failed.');
    setBatch(json.data);
    setMessage(json.message || (json.skippedExamples ? 'Example rows were ignored.' : 'Review the rows before saving.'));
  }

  function patchRow(id, patch) {
    setBatch((current) => current && { ...current, rows: current.rows.map((row) => row.id === id ? { ...row, ...patch, normalized: patch.normalized || row.normalized } : row) });
  }

  async function validateAgain() {
    if (!batch) return;
    setBusy(true);
    const response = await fetch(`/api/seo/imports/${batch.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rows: batch.rows.map((row) => ({ id: row.id, data: row.normalized, included: row.included, conflictAction: row.conflictAction })) }) });
    const json = await response.json();
    setBusy(false);
    if (response.ok) { setBatch(json.data); setMessage('Validation updated.'); } else setMessage(json.error || 'Could not validate.');
  }

  async function persist(current = batch) {
    const response = await fetch(`/api/seo/imports/${current.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rows: current.rows.map((row) => ({ id: row.id, data: row.normalized, included: row.included && row.status !== 'excluded', conflictAction: row.conflictAction })) }) });
    const json = await response.json();
    if (!response.ok) { setMessage(json.error || 'Could not save corrections.'); return null; }
    setBatch(json.data);
    return json.data;
  }

  async function commit(mode) {
    if (!batch) return;
    setBusy(true);
    const saved = await persist();
    if (!saved) { setBusy(false); return; }
    const response = await fetch(`/api/seo/imports/${saved.id}/commit`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode, rowIds: saved.rows.filter((row) => row.included).map((row) => row.id) }) });
    const json = await response.json();
    setBusy(false);
    if (!response.ok) return setMessage(json.error || 'Import failed.');
    setMessage(`${json.data.imported.length} draft record${json.data.imported.length === 1 ? '' : 's'} saved. They stay unpublished until an administrator approves them.`);
    if (onComplete) onComplete();
  }

  async function submit() {
    if (!batch) return;
    setBusy(true);
    const response = await fetch(`/api/seo/imports/${batch.id}/submit`, { method: 'POST' });
    const json = await response.json();
    setBusy(false);
    setMessage(response.ok ? `${json.data.submitted} record${json.data.submitted === 1 ? '' : 's'} published successfully.` : json.error || 'Could not publish.');
  }

  async function cancel() {
    if (!batch) return;
    await fetch(`/api/seo/imports/${batch.id}`, { method: 'DELETE' });
    setBatch(null); setEditing(null); setPreview(null); setMessage('Import cancelled. Nothing was saved.');
  }

  async function saveEdit() {
    const row = batch.rows.find((item) => item.id === editing.id);
    patchRow(editing.id, { normalized: editing.normalized });
    setBusy(true);
    const response = await fetch(`/api/seo/imports/${batch.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rows: batch.rows.map((item) => ({ id: item.id, data: item.id === editing.id ? editing.normalized : item.normalized, included: item.included, conflictAction: item.conflictAction })) }) });
    const json = await response.json();
    setBusy(false);
    if (response.ok) { setBatch(json.data); setEditing(null); setMessage('Row updated.'); } else setMessage(json.error || 'Could not save the correction.');
    return row;
  }

  return <div className="seo-card" style={{ marginTop: 16 }}>
    <div className="seo-toolbar"><div><h2 style={{ margin: 0 }}>Import {importType}</h2><p className="seo-muted">Upload a completed template. Records are validated before anything is saved.</p></div><label className="seo-btn">Upload file<input type="file" accept=".xlsx,.csv,.json,application/json,text/csv" hidden onChange={upload} disabled={busy} /></label></div>
    {message && <div className={`seo-alert ${/saved|updated|submitted|ignored|cancelled/i.test(message) ? 'seo-success' : ''}`}>{message}</div>}
    {batch && <>
      <div className="seo-grid" style={{ margin: '12px 0' }}>{[['Rows', batch.totalRows], ['Valid', batch.validRows], ['Warnings', batch.warningRows], ['Invalid', batch.invalidRows]].map(([label, value]) => <div key={label} className="seo-stat"><span className="seo-muted">{label}</span><strong>{value}</strong></div>)}</div>
      <div className="seo-table-wrap"><table className="seo-table"><thead><tr><th></th><th>Row</th><th>Title</th><th>Slug</th><th>Category</th><th>Author</th><th>Date</th><th>SEO</th><th>Status</th><th>Errors</th><th>Warnings</th><th></th></tr></thead><tbody>
        {batch.rows.map((row) => <tr key={row.id}><td><input type="checkbox" checked={Boolean(row.included)} disabled={row.status === 'invalid'} onChange={(event) => patchRow(row.id, { included: event.target.checked })} /></td><td>{row.rowNumber}</td><td>{row.title}</td><td>{row.slug}</td><td>{row.category}</td><td>{row.author}</td><td>{row.publishDate ? String(row.publishDate).slice(0, 10) : ''}</td><td>{row.seoScore ?? '—'}</td><td><span className={`seo-badge ${STATUS_CLASS[row.status] || ''}`}>{row.status}</span></td><td>{(row.errors || []).join(' ')}</td><td>{(row.warnings || []).join(' ')}</td><td><div className="seo-import-actions"><button className="seo-btn secondary" type="button" onClick={() => setEditing({ id: row.id, normalized: row.normalized })}>Edit</button>{importType === 'blog' && <button className="seo-btn secondary" type="button" onClick={() => setPreview(row.normalized)}>Preview</button>}<button className="seo-btn danger" type="button" onClick={() => patchRow(row.id, { included: false, status: 'excluded' })}>Remove</button>{row.existingStatus && <select className="seo-select" value={row.conflictAction || ''} onChange={(event) => patchRow(row.id, { conflictAction: event.target.value })}><option value="">Choose…</option><option value="skip">Skip</option><option value="update_draft">Update existing draft</option><option value="new_version">Create as a new version</option></select>}</div></td></tr>)}
      </tbody></table></div>
      <div className="seo-import-actions" style={{ marginTop: 12 }}><button className="seo-btn secondary" type="button" disabled={busy} onClick={validateAgain}>Validate again</button><button className="seo-btn" type="button" disabled={busy} onClick={() => commit('valid')}>Save all valid records as draft</button><button className="seo-btn" type="button" disabled={busy} onClick={() => commit('selected')}>Import selected records</button><button className="seo-btn secondary" type="button" disabled={busy} onClick={submit}>Publish imported records</button><button className="seo-btn danger" type="button" disabled={busy} onClick={cancel}>Cancel import</button></div>
    </>}
    {preview && <div style={{ marginTop: 16 }}><div className="seo-toolbar"><h3>Blog preview</h3><button className="seo-btn secondary" type="button" onClick={() => setPreview(null)}>Close</button></div><div className="seo-preview-frame desktop"><BlogArticle blog={articleFrom(preview)} embedded /></div></div>}
    {editing && <div style={{ marginTop: 16 }}>{importType === 'blog' ? <BlogEditor value={editing.normalized} saving={busy} onChange={(next) => setEditing({ ...editing, normalized: next })} onSave={saveEdit} onSubmit={saveEdit} message="" /> : <div className="seo-card seo-form"><h3>Edit row</h3>{Object.entries(editing.normalized).filter(([key]) => !['sections', 'seoScore', 'seoLabel'].includes(key)).map(([key, fieldValue]) => <label key={key}>{key}<input className="seo-input" value={typeof fieldValue === 'string' || typeof fieldValue === 'number' ? fieldValue : JSON.stringify(fieldValue ?? '')} onChange={(event) => setEditing({ ...editing, normalized: { ...editing.normalized, [key]: event.target.value } })} /></label>)}<button className="seo-btn" type="button" onClick={saveEdit}>Save correction</button></div>}</div>}
  </div>;
}
