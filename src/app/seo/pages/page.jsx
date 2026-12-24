'use client';

import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Check, Copy, Eye, Pencil, Send, Trash2 } from 'lucide-react';
import ImportSeoPageModal from '../components/ImportSeoPageModal';
import ExportContentModal from '../components/ExportContentModal';
import ContentThumbnail from '../components/ContentThumbnail';
import { SeoStaffContext } from '../components/SeoStaffContext';
import { IMPORT_KEY, STATUS_OPTIONS, formatDate, readJson, statusMeta } from '../components/seoPageShared';

function pageViewHref(row) {
  const externalId = String(row.external_id || row.externalId || '');
  if (externalId.startsWith('hardcoded:/')) {
    const publicPath = externalId.slice('hardcoded:'.length);
    if (publicPath.startsWith('/') && !publicPath.startsWith('//')) return publicPath;
  }
  return `/seo-page-preview/${encodeURIComponent(row.id)}`;
}

function pagePublicPath(row) {
  const previewPath = pageViewHref(row);
  const externalId = String(row.external_id || row.externalId || '');
  if (externalId.startsWith('hardcoded:/')) return previewPath;
  return row.slug ? `/${String(row.slug).replace(/^\/+/, '')}` : previewPath;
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
  const staff = useContext(SeoStaffContext);
  const router = useRouter();
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 1 });
  const [counts, setCounts] = useState({});
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [createdBy, setCreatedBy] = useState('');
  const [creators, setCreators] = useState([]);
  const [hardcodedSummary, setHardcodedSummary] = useState(null);
  const [canViewAll, setCanViewAll] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const copyTimerRef = useRef(null);
  const activeRequest = useRef(null);
  const [allowed, setAllowed] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [importOpen, setImportOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    activeRequest.current?.abort();
    const request = new AbortController();
    activeRequest.current = request;
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: String(limit), sort: 'updated_at', order: 'desc' });
    if (search.trim()) params.set('search', search.trim());
    if (status) params.set('status', status);
    if (createdBy) params.set('createdBy', createdBy);
    try {
      const response = await fetch(`/api/seo/pages?${params}`, { signal: request.signal });
      const json = await readJson(response);
      if (request.signal.aborted) return;
      if (response.status === 403) { setAllowed(false); return; }
      if (response.ok) {
        setAllowed(true);
        const list = json.data || json.rows || [];
        setRows(list);
        if (json.pagination?.page && json.pagination.page !== page) setPage(json.pagination.page);
        setPagination(json.pagination || { page, limit, total: list.length, pages: 1 });
        setCounts(json.counts || {});
        setCanViewAll(json.canViewAll === true);
        setCreators(Array.isArray(json.creators) ? json.creators : []);
        setHardcodedSummary(json.hardcodedSummary || null);
      } else setMessage({ type: 'error', text: json.error || 'Could not load pages.' });
    } catch {
      if (!request.signal.aborted) setMessage({ type: 'error', text: 'Could not reach the server.' });
    } finally {
      if (!request.signal.aborted) setLoading(false);
    }
  }, [page, limit, search, status, createdBy]);

  useEffect(() => {
    if (!staff?.id) return;
    const timer = setTimeout(load, 350);
    return () => { clearTimeout(timer); activeRequest.current?.abort(); };
  }, [load, staff?.id]);

  function filterBy(setFilter, value) {
    setFilter(value);
    setPage(1);
  }

  useEffect(() => () => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
  }, []);

  async function copyPageUrl(row) {
    try {
      const url = new URL(pagePublicPath(row), window.location.origin).toString();
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const input = document.createElement('textarea');
        input.value = url;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      setCopiedId(row.id);
      copyTimerRef.current = setTimeout(() => setCopiedId(null), 1800);
      setMessage({ type: 'ok', text: `Page URL copied: ${url}` });
    } catch {
      setMessage({ type: 'error', text: 'Could not copy the page URL.' });
    }
  }

  async function submitRow(row) {
    setBusyId(row.id);
    const response = await fetch(`/api/seo/pages/${row.id}/submit`, { method: 'POST' });
    const json = await readJson(response);
    setBusyId(null);
    setMessage(response.ok ? { type: 'ok', text: 'Published successfully.' } : { type: 'error', text: json.error || (json.errors || []).join(' ') || 'Could not publish.' });
    if (response.ok) load();
  }

  async function deletePage(row) {
    if (!window.confirm(`Delete SEO page “${row.title || 'Untitled page'}”?`)) return;
    setBusyId(row.id);
    const response = await fetch(`/api/seo/pages/${row.id}`, { method: 'DELETE' });
    const json = await readJson(response);
    setBusyId(null);
    setMessage(response.ok ? { type: 'ok', text: 'SEO page deleted.' } : { type: 'error', text: json.error || 'Could not delete SEO page.' });
    if (response.ok) load();
  }

  function openImported(mapped) {
    sessionStorage.setItem(IMPORT_KEY, JSON.stringify({ staffId: staff.id, page: mapped }));
    router.push('/seo/pages/new?from=import');
  }

  const pageNumbers = useMemo(() => {
    const total = pagination.pages || 1; const cur = pagination.page || page;
    const set = new Set([1, total, cur - 1, cur, cur + 1]);
    return [...set].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  }, [pagination, page]);

  const actions = (row) => <div className="content-actions" aria-label={`Actions for ${row.title}`}>
    <a className="content-action content-action-icon content-view-action" title="View full SEO page" aria-label="View full SEO page" href={pageViewHref(row)} target="_blank" rel="noopener noreferrer"><Eye aria-hidden="true" /></a>
    {row.canManage && <>
      {staff.permissions.includes('seo.page.edit') && <Link className="content-action content-action-icon content-edit-action" title="Edit SEO page" aria-label="Edit SEO page" href={`/seo/pages/${row.id}`}><Pencil aria-hidden="true" /></Link>}
      {staff.permissions.includes('seo.page.create') && <button
        type="button"
        className={`content-action content-action-icon content-copy-action ${copiedId === row.id ? 'copied' : ''}`}
        title={copiedId === row.id ? 'Copied!' : 'Copy page URL'}
        aria-label={copiedId === row.id ? 'Copied page URL' : 'Copy page URL'}
        data-copied={copiedId === row.id ? 'true' : undefined}
        onClick={() => copyPageUrl(row)}
      >{copiedId === row.id ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}</button>}
      {staff.permissions.includes('seo.page.submit') && ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'CHANGES_REQUESTED', 'REJECTED', 'UNPUBLISHED'].includes(row.status) && <button type="button" className="content-action content-action-icon content-submit-action" title="Publish page" aria-label="Publish page" disabled={busyId === row.id} onClick={() => submitRow(row)}><Send aria-hidden="true" /></button>}
      {staff.permissions.includes('seo.page.delete') && <button type="button" className="content-action content-action-icon content-delete-action" title="Delete SEO page" aria-label="Delete SEO page" disabled={busyId === row.id} onClick={() => deletePage(row)}><Trash2 aria-hidden="true" /></button>}
    </>}
  </div>;

  const thumb = (row) => <ContentThumbnail src={row.hero_json?.imageUrl || row.hero_json?.image_url || row.hero?.imageUrl || row.featured_image_url || row.og_image_url} alt={row.hero_json?.imageAlt || row.featured_image_alt || row.title || ''} />;

  if (!staff) return <main className="seo-content">Loading SEO pages…</main>;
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
      {[
        ['All', counts.total ?? pagination.total ?? 0, ''],
        ['Drafts', counts.drafts || 0, 'DRAFT'],
        ['Pending', counts.pending || 0, 'PENDING_APPROVAL'],
        ['Published', counts.published || 0, 'PUBLISHED'],
      ].map(([label, count, valueStatus]) => (
        <button
          type="button"
          key={label}
          className={`cms-count ${status === valueStatus ? 'on' : ''}`}
          onClick={() => filterBy(setStatus, valueStatus)}
        >
          {label} ({count})
        </button>
      ))}
    </div>

    <div className="seo-card">
      <div className={`cms-controls cms-controls-pages${canViewAll ? ' with-creators' : ''}`}>
        <label className="seo-muted">Show <select className="seo-select" value={limit} onChange={(e) => filterBy(setLimit, Number(e.target.value))}>{[10, 20, 50, 100].map((n) => <option key={n} value={n}>{n}</option>)}</select> entries</label>
        <input className="seo-input grow" placeholder="Search title, slug or keyword" value={search} onChange={(e) => filterBy(setSearch, e.target.value)} />
        {canViewAll && <select className="seo-select" aria-label="Filter by creator" value={createdBy} onChange={(e) => filterBy(setCreatedBy, e.target.value)}>
          <option value="">All creators ({creators.length} accounts)</option>
          {creators.map((c) => <option key={c.id} value={String(c.id)}>{c.name} ({c.total_pages})</option>)}
          {(hardcodedSummary?.total_pages || 0) > 0 && <option value="hardcoded">Hardcoded Pages ({hardcodedSummary.total_pages})</option>}
        </select>}
        <select className="seo-select" aria-label="Filter by status" value={status} onChange={(e) => filterBy(setStatus, e.target.value)}><option value="">All statuses</option>{STATUS_OPTIONS.map((s) => <option key={s} value={s}>{statusMeta(s)[0]}</option>)}</select>
      </div>

      <div className="seo-table-wrap cms-table-wrap seo-pages-table" role="region" aria-label="SEO pages" tabIndex={0}>
        <table className="cms-table">
          <thead><tr><th>Sr.No</th><th>Image</th><th>Title</th><th>Slug</th><th>Status</th><th>Date</th><th>Created By</th><th>Actions</th></tr></thead>
          <tbody>
            {rows.map((row, i) => <tr key={row.id}>
              <td>{(pagination.page - 1) * pagination.limit + i + 1}</td>
              <td>{thumb(row)}</td>
              <td><div className="cms-title">{row.title}</div><Desc text={row.short_description} /></td>
              <td><span className="cms-slug">/{row.slug}</span></td>
              <td><StatusBadge status={row.status} /></td>
              <td>{formatDate(row.updated_at || row.created_at)}</td>
              <td>{row.created_by_name || '—'}</td>
              <td>{actions(row)}</td>
            </tr>)}
            {!rows.length && <tr><td colSpan={8} style={{ textAlign: 'center', padding: 30 }}>{loading ? 'Loading…' : 'No SEO pages found. Click “+ Add SEO Page” to create one.'}</td></tr>}
          </tbody>
        </table>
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
    {exportOpen && <ExportContentModal type="seo" createdBy={canViewAll ? createdBy : ''} onClose={() => setExportOpen(false)} />}
  </main>;
}

