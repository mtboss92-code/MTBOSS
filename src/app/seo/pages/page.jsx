'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Copy, Eye, Pencil, Send, Trash2 } from 'lucide-react';
import ImportSeoPageModal from '../components/ImportSeoPageModal';
import ExportContentModal from '../components/ExportContentModal';
import ContentThumbnail from '../components/ContentThumbnail';
import { IMPORT_KEY, STATUS_OPTIONS, formatDate, normalizePage, readJson, slugify, statusMeta } from '../components/seoPageShared';

function pageViewHref(row) {
  const externalId = String(row.external_id || row.externalId || '');
  if (externalId.startsWith('hardcoded:/')) {
    const publicPath = externalId.slice('hardcoded:'.length);
    if (publicPath.startsWith('/') && !publicPath.startsWith('//')) return publicPath;
  }
  return `/seo-page-preview/${encodeURIComponent(row.id)}`;
}

function StatusBadge({ status }) {
  const [label, tone] = statusMeta(status);
  return <span className={`cms-status ${tone}`}>{label}</span>;
}

function Desc({ text }) {
  const [open, setOpen] = useState(false);
  const t = text || '';
  if (t.length <= 90) return <div className="cms-desc">{t || '—'}</div>;
  return <div className="cms-desc">{open ? t : `${t.slice(0, 90)}…`}<button type="button" className="cms-more" onClick={() => setOpen(!open)}>{open ? 'Show less' : 'Read more'}</button></div>;
}

export default function SeoPagesListing() {
  const router = useRouter();
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 1 });
  const [counts, setCounts] = useState({});
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [allowed, setAllowed] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [importOpen, setImportOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: String(limit), sort: 'updated_at', order: 'desc' });
    if (search.trim()) params.set('search', search.trim());
    if (status) params.set('status', status);
    try {
      const response = await fetch(`/api/seo/pages?${params}`);
      const json = await readJson(response);
      if (response.status === 403) { setAllowed(false); return; }
      if (response.ok) {
        setAllowed(true);
        const list = json.data || json.rows || [];
        setRows(list);
        setPagination(json.pagination || { page, limit, total: list.length, pages: 1 });
        setCounts(json.counts || {});
      } else setMessage({ type: 'error', text: json.error || 'Could not load pages.' });
    } catch { setMessage({ type: 'error', text: 'Could not reach the server.' }); }
    finally { setLoading(false); }
  }, [page, limit, search, status]);

  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);
  useEffect(() => { setPage(1); }, [search, status, limit]);

  async function fetchFull(id) {
    const response = await fetch(`/api/seo/pages/${id}`);
    const json = await readJson(response);
    if (!response.ok || json.success === false) throw new Error(json.error || 'Could not load page.');
    return json.data;
  }

  async function duplicate(row) {
    setBusyId(row.id);
    try {
      const full = normalizePage(await fetchFull(row.id));
      const copy = { ...full, id: undefined, title: `${full.title} (Copy)`, slug: `${slugify(full.slug || full.title)}-copy`, status: 'DRAFT', canonicalUrl: '', rejectionComment: undefined };
      sessionStorage.setItem(IMPORT_KEY, JSON.stringify(copy));
      router.push('/seo/pages/new?from=import');
    } catch (e) { setMessage({ type: 'error', text: e.message }); setBusyId(null); }
  }

  async function submitRow(row) {
    setBusyId(row.id);
    const response = await fetch(`/api/seo/pages/${row.id}/submit`, { method: 'POST' });
    const json = await readJson(response);
    setBusyId(null);
    setMessage(response.ok ? { type: 'ok', text: 'Published successfully.' } : { type: 'error', text: json.error || (json.errors || []).join(' ') || 'Could not publish.' });
    if (response.ok) load();
  }

  async function deleteDraft(row) {
    if (row.status !== 'DRAFT') return;
    if (!window.confirm(`Delete draft “${row.title || 'Untitled page'}”?`)) return;
    setBusyId(row.id);
    const response = await fetch(`/api/seo/pages/${row.id}`, { method: 'DELETE' });
    const json = await readJson(response);
    setBusyId(null);
    setMessage(response.ok ? { type: 'ok', text: 'Draft deleted.' } : { type: 'error', text: json.error || 'Could not delete draft.' });
    if (response.ok) load();
  }

  function openImported(mapped) {
    sessionStorage.setItem(IMPORT_KEY, JSON.stringify(mapped));
    router.push('/seo/pages/new?from=import');
  }

  const pageNumbers = useMemo(() => {
    const total = pagination.pages || 1; const cur = pagination.page || page;
    const set = new Set([1, total, cur - 1, cur, cur + 1]);
    return [...set].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  }, [pagination, page]);

  const actions = (row) => <div className="content-actions" aria-label={`Actions for ${row.title}`}>
    <a className="content-action content-action-icon content-view-action" title="View full SEO page" aria-label="View full SEO page" href={pageViewHref(row)} target="_blank" rel="noopener noreferrer"><Eye aria-hidden="true" /></a>
    <Link className="content-action content-action-icon content-edit-action" title="Edit SEO page" aria-label="Edit SEO page" href={`/seo/pages/${row.id}`}><Pencil aria-hidden="true" /></Link>
    <button type="button" className="content-action content-action-icon content-copy-action" title="Duplicate SEO page" aria-label="Duplicate SEO page" disabled={busyId === row.id} onClick={() => duplicate(row)}><Copy aria-hidden="true" /></button>
    {['DRAFT', 'CHANGES_REQUESTED', 'REJECTED', 'UNPUBLISHED'].includes(row.status) && <button type="button" className="content-action content-action-icon content-submit-action" title="Publish page" aria-label="Publish page" disabled={busyId === row.id} onClick={() => submitRow(row)}><Send aria-hidden="true" /></button>}
    {row.status === 'DRAFT' && <button type="button" className="content-action content-action-icon content-delete-action" title="Delete draft" aria-label="Delete draft" disabled={busyId === row.id} onClick={() => deleteDraft(row)}><Trash2 aria-hidden="true" /></button>}
  </div>;

  const thumb = (row) => <ContentThumbnail src={row.featured_image_url || row.og_image_url || row.hero?.imageUrl} alt={row.featured_image_alt || row.title || ''} />;

  if (allowed === false) return <main className="seo-content"><div className="seo-alert">You do not have permission to manage SEO pages.</div></main>;

  return <main className="seo-content">
    <div className="cms-head">
      <div><h1>Manage SEO Pages</h1><p className="seo-muted" style={{ margin: '4px 0 0' }}>Create and manage keyword-targeted MTBoss landing pages</p></div>
      <div className="cms-head-actions">
        <button type="button" className="seo-btn outline" onClick={() => setExportOpen(true)}>Export Sheet</button>
        <button type="button" className="seo-btn outline" onClick={() => { window.location.assign('/api/seo/pages/template?format=docx'); }}>Template (.docx)</button>
        <button type="button" className="seo-btn secondary" onClick={() => setImportOpen(true)}>Import Page</button>
        <Link className="seo-btn" href="/seo/pages/new">+ Add SEO Page</Link>
      </div>
    </div>

    {message.text && <div className={`seo-alert ${message.type === 'ok' ? 'seo-success' : ''}`} style={{ marginBottom: 12 }} role="status">{message.text}</div>}

    <div className="cms-counts">
      <button type="button" className={`cms-count ${!status ? 'on' : ''}`} onClick={() => setStatus('')}>All</button>
      {Object.entries(counts).filter(([, n]) => n > 0).map(([key, n]) => <button type="button" key={key} className={`cms-count ${status === key ? 'on' : ''}`} onClick={() => setStatus(key)}>{statusMeta(key)[0]} ({n})</button>)}
    </div>

    <div className="seo-card">
      <div className="cms-controls cms-controls-pages">
        <label className="seo-muted">Show <select className="seo-select" value={limit} onChange={(e) => setLimit(Number(e.target.value))}>{[10, 20, 50, 100].map((n) => <option key={n} value={n}>{n}</option>)}</select> entries</label>
        <input className="seo-input grow" placeholder="Search title, slug or keyword" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="seo-select" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{STATUS_OPTIONS.map((s) => <option key={s} value={s}>{statusMeta(s)[0]}</option>)}</select>
      </div>

      <div className="seo-table-wrap cms-table-wrap">
        <table className="cms-table">
          <thead><tr><th>Sr.No</th><th>Image</th><th>Title</th><th>Slug</th><th>Status</th><th>Date</th><th>Created By</th><th>Actions</th></tr></thead>
          <tbody>
            {rows.map((row, i) => <tr key={row.id}>
              <td>{(pagination.page - 1) * pagination.limit + i + 1}</td>
              <td>{thumb(row)}</td>
              <td><div className="cms-title">{row.title}</div><Desc text={row.short_description} /></td>
              <td><span className="cms-slug">/landing/{row.slug}</span></td>
              <td><StatusBadge status={row.status} /></td>
              <td>{formatDate(row.updated_at || row.created_at)}</td>
              <td>{row.created_by_name || '—'}</td>
              <td>{actions(row)}</td>
            </tr>)}
            {!rows.length && <tr><td colSpan={8} style={{ textAlign: 'center', padding: 30 }}>{loading ? 'Loading…' : 'No SEO pages found. Click “+ Add SEO Page” to create one.'}</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="cms-cards">
        {rows.map((row) => <div className="cms-card" key={row.id}>
          <div className="cms-card-top">{thumb(row)}<div><div className="cms-title">{row.title}</div><span className="cms-slug">/landing/{row.slug}</span></div></div>
          <Desc text={row.short_description} />
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}><StatusBadge status={row.status} /><span className="seo-muted">{formatDate(row.updated_at || row.created_at)} · {row.created_by_name || '—'}</span></div>
          {actions(row)}
        </div>)}
        {!rows.length && <p className="seo-muted">{loading ? 'Loading…' : 'No SEO pages found.'}</p>}
      </div>

      <div className="cms-pager">
        <span className="seo-muted">{pagination.total ? `Showing ${(pagination.page - 1) * pagination.limit + 1}–${Math.min(pagination.page * pagination.limit, pagination.total)} of ${pagination.total}` : 'No entries'}</span>
        <div className="cms-pager-btns">
          <button type="button" className="seo-btn sm secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          {pageNumbers.map((n, idx) => <span key={n} style={{ display: 'contents' }}>
            {idx > 0 && n - pageNumbers[idx - 1] > 1 && <span className="seo-muted">…</span>}
            <button type="button" className={`seo-btn sm ${n === page ? 'cur' : 'secondary'}`} onClick={() => setPage(n)}>{n}</button>
          </span>)}
          <button type="button" className="seo-btn sm secondary" disabled={page >= (pagination.pages || 1)} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      </div>
    </div>

    {importOpen && <ImportSeoPageModal onClose={() => setImportOpen(false)} onOpenEditor={openImported} onSaved={(d) => { setImportOpen(false); setMessage({ type: 'ok', text: 'Imported page saved as draft.' }); load(); if (d?.id) router.push(`/seo/pages/${d.id}`); }} />}
    {exportOpen && <ExportContentModal type="seo" onClose={() => setExportOpen(false)} />}
  </main>;
}

