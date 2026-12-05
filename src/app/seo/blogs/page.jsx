'use client';

import { useCallback, useEffect, useState } from 'react';
import BlogEditor from '../components/BlogEditor';
import { emptyBlog } from '@/lib/content-import';

const PAGE_SIZES = [10, 20, 50, 100];

export default function SeoBlogsPage() {
  const [allowed, setAllowed] = useState(null);
  const [rows, setRows] = useState([]);
  const [counts, setCounts] = useState({});
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [author, setAuthor] = useState('');
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [editor, setEditor] = useState(null);
  const [blogId, setBlogId] = useState(null);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [importMode, setImportMode] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [savedAt, setSavedAt] = useState(0);

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (status) params.set('status', status);
    if (category) params.set('category', category);
    if (author) params.set('author', author);
    params.set('limit', String(limit));
    params.set('page', String(page));
    const response = await fetch(`/api/seo/blogs?${params}`);
    const json = await response.json();
    if (response.status === 403) return setAllowed(false);
    if (response.ok) {
      setAllowed(true);
      setRows(json.data || []);
      setCounts(json.counts || {});
      setTotal(json.pagination?.total || json.total || (json.data || []).length);
    }
  }, [search, status, category, author, limit, page]);

  useEffect(() => {
    const timer = setTimeout(() => { load(); }, 200);
    return () => clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    const editId = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('edit') : '';
    if (editId) void openBlog(editId);
    // Open the URL-addressed draft only once; filters continue to use the normal loader.
  }, []);

  async function openBlog(id) {
    const response = await fetch(`/api/seo/blogs/${id}`);
    const json = await response.json();
    if (!response.ok) return setMessage(json.error || 'Could not open the article.');
    const source = { ...(json.version?.snapshot_json || json.data), id };
    setBlogId(id);
    setEditor(source);
    setSavedAt(0);
    setImportMode(false);
    setMessage(json.version ? `Editing draft version (${json.version.status}). The published article stays live.` : '');
  }

  async function duplicateBlog(id) {
    const response = await fetch(`/api/seo/blogs/${id}`);
    const json = await response.json();
    if (!response.ok) return setMessage(json.error || 'Could not duplicate.');
    const source = { ...(json.version?.snapshot_json || json.data), id: undefined, slug: `${json.data?.slug || 'blog'}-copy`, status: 'DRAFT', title: `${json.data?.title || 'Blog'} (Copy)` };
    setBlogId(null);
    setEditor(source);
    setSavedAt(0);
    setImportMode(false);
    setMessage('Duplicated as a new draft. Review and save.');
  }

  async function save(nextEditor = editor) {
    if (saving) return null;
    setSaving(true); setMessage('');
    setFieldErrors({});
    try {
      const response = await fetch(blogId ? `/api/seo/blogs/${blogId}` : '/api/seo/blogs', { method: blogId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...nextEditor, publishDate: nextEditor?.publishDate || null }) });
      const text = await response.text();
      let json = {}; try { json = text ? JSON.parse(text) : {}; } catch { json = { message: 'The server returned an invalid response.' }; }
      if (!response.ok) {
        setFieldErrors(json.fieldErrors || {});
        setMessage(json.message || (json.errors || []).join(' ') || 'Could not save the draft.');
        return null;
      }
      const savedId = json.data?.id || blogId;
      if (!blogId && savedId) {
        setBlogId(savedId);
        window.history.replaceState({}, '', `/seo/blogs?edit=${savedId}`);
      }
      setEditor((current) => ({ ...current, ...(json.data || {}), status: json.data?.status || 'DRAFT' }));
      setSavedAt(Date.now());
      try { localStorage.removeItem('mtboss-blog-draft-new'); localStorage.removeItem(`mtboss-blog-draft-${nextEditor?.slug || 'new'}`); } catch { /* storage may be unavailable */ }
      setMessage(json.message || 'Blog draft saved successfully');
      await load();
      return { id: savedId, data: json.data };
    } catch (error) {
      console.error('Save draft request failed:', error);
      setMessage('Could not connect to the blog API. Your local draft is still available.');
      return null;
    } finally { setSaving(false); }
  }

  async function submit(nextEditor = editor) {
    const saved = await save(nextEditor);
    if (!saved?.id) return;
    setSaving(true); setFieldErrors({});
    try {
      const response = await fetch(`/api/seo/blogs/${saved.id}/submit`, { method: 'POST' });
      const json = await response.json().catch(() => ({}));
      if (!response.ok) { setFieldErrors(json.fieldErrors || {}); setMessage(json.message || json.error || (json.errors || []).join(' ') || 'Could not submit.'); return; }
      setEditor((current) => ({ ...current, status: json.status || 'PENDING_APPROVAL' }));
      setMessage('Submitted for approval.'); await load();
    } catch (error) { console.error('Submit blog request failed:', error); setMessage('Could not connect to the approval API.'); }
    finally { setSaving(false); }
  }

  async function deleteBlog(id) {
    setSaving(true);
    const response = await fetch(`/api/seo/blogs/${id}`, { method: 'DELETE' });
    const json = await response.json().catch(() => ({}));
    setSaving(false);
    setConfirmDelete(null);
    setMessage(response.ok ? 'Blog archived.' : json.error || 'Could not delete.');
    if (blogId === id) { setEditor(null); setBlogId(null); }
    load();
  }

  const totalPages = Math.max(1, Math.ceil(total / limit) || 1);
  const categories = [...new Set(rows.map((r) => r.category).filter(Boolean))];
  const authors = [...new Set(rows.map((r) => r.author_name || r.author).filter(Boolean))];

  if (allowed === false) return <main className="seo-content"><div className="seo-alert">You do not have permission to manage blogs.</div></main>;

  if (editor) {
    return <main className="seo-content">
      <BlogEditor
        value={editor}
        onChange={(next) => { if (next === null) { setEditor(null); setBlogId(null); setImportMode(false); } else setEditor(next); }}
        onSave={save}
        onSubmit={submit}
        saving={saving}
        message={message}
        fieldErrors={fieldErrors}
        savedAt={savedAt}
        startInImport={importMode}
      />
    </main>;
  }

  return <main className="seo-content">
    <div className="cms-head">
      <div>
        <h1>Manage Blogs</h1>
        <p className="seo-muted">Create and manage MT BOSS articles with DOCX import, preview and approval.</p>
      </div>
      <div className="cms-head-actions">
        <button className="seo-btn outline" type="button" onClick={() => { window.location.assign('/api/seo/exports?type=blog'); }}>Export Sheet</button>
        <button className="seo-btn outline" type="button" onClick={() => { window.location.assign('/api/seo/imports/template?type=blog&format=docx'); }}>Template (.docx)</button>
        <button className="seo-btn outline" type="button" onClick={() => { setBlogId(null); setEditor(emptyBlog()); setSavedAt(0); setImportMode(true); setMessage(''); }}>Import Blog</button>
        <button className="seo-btn" type="button" onClick={() => { setBlogId(null); setEditor(emptyBlog()); setSavedAt(0); setImportMode(false); setMessage(''); }}>+ Add Blog</button>
      </div>
    </div>
    <div className="cms-counts">
      {[['All', counts.total || rows.length, ''], ['Drafts', counts.drafts || 0, 'DRAFT'], ['Pending', counts.pending || 0, 'PENDING_APPROVAL'], ['Published', counts.published || 0, 'PUBLISHED']].map(([label, value, valueStatus]) => (
        <button key={label} type="button" className={`cms-count ${status === valueStatus ? 'on' : ''}`} onClick={() => { setStatus(valueStatus); setPage(1); }}>{label}: {value}</button>
      ))}
    </div>
    <div className="seo-card">
      <div className="cms-controls">
        <label className="cms-page-size">Show
          <select className="seo-select" value={limit} onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}>
            {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          entries
        </label>
        <input className="seo-input grow" placeholder="Search title, slug, author or category" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
        <select className="seo-select" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}>
          <option value="">All categories</option>
          {categories.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <select className="seo-select" value={author} onChange={(event) => { setAuthor(event.target.value); setPage(1); }}>
          <option value="">All authors</option>
          {authors.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <select className="seo-select" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          {['DRAFT', 'PENDING_REVIEW', 'PENDING_APPROVAL', 'CHANGES_REQUESTED', 'APPROVED', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED'].map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>
      <div className="cms-table-wrap">
        <table className="cms-table">
          <thead>
            <tr>
              <th>Sr.</th><th>Image</th><th>Blog Title</th><th>Slug</th><th>Category</th><th>Author</th><th>Status</th><th>Date</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id}>
                <td>{(page - 1) * limit + index + 1}</td>
                <td>
                  {row.cover_image || row.featured_image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="cms-thumb" src={row.cover_image || row.featured_image_url} alt="" />
                  ) : <div className="cms-thumb">No image</div>}
                </td>
                <td><div className="cms-title" title={row.title}>{row.title}</div><div className="cms-desc">{row.excerpt || '—'}</div></td>
                <td><span className="cms-slug" title={row.slug}>{row.slug}</span></td>
                <td>{row.category || '—'}</td>
                <td>{row.author_name || row.author || '—'}</td>
                <td><span className={`cms-status ${String(row.status).toLowerCase().includes('publish') ? 'green' : 'grey'}`}>{row.status}</span></td>
                <td>{row.updated_at ? new Date(row.updated_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</td>
                <td>
                  <div className="cms-actions">
                    <a className="seo-btn secondary sm" href={`/blog/${row.slug}`} target="_blank" rel="noreferrer">Preview</a>
                    <button className="seo-btn secondary sm" type="button" onClick={() => openBlog(row.id)}>Edit</button>
                    <button className="seo-btn secondary sm" type="button" onClick={() => duplicateBlog(row.id)}>Duplicate</button>
                    <button className="seo-btn danger sm" type="button" onClick={() => setConfirmDelete(row)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={9}>No articles match these filters.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="cms-pager">
        <span className="seo-muted">Page {page} of {totalPages}</span>
        <div className="cms-pager-btns">
          <button type="button" className="seo-btn secondary sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</button>
          <button type="button" className="seo-btn secondary sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      </div>
    </div>
    {confirmDelete && (
      <div className="cms-modal-bg" role="dialog" aria-modal="true">
        <div className="cms-modal">
          <h2>Archive blog?</h2>
          <p>Archive “{confirmDelete.title}”? It will no longer appear publicly.</p>
          <div className="cms-modal-foot">
            <button type="button" className="seo-btn secondary" onClick={() => setConfirmDelete(null)}>Cancel</button>
            <button type="button" className="seo-btn danger" disabled={saving} onClick={() => deleteBlog(confirmDelete.id)}>Archive</button>
          </div>
        </div>
      </div>
    )}
  </main>;
}
