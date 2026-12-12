'use client';

import { useCallback, useEffect, useState } from 'react';
import { Copy, Eye, Pencil, Trash2 } from 'lucide-react';
import BlogEditor from '../components/BlogEditor';
import ContentThumbnail from '../components/ContentThumbnail';
import ExportContentModal from '../components/ExportContentModal';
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
  const [importMode, setImportMode] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [savedAt, setSavedAt] = useState(0);
  const [exportOpen, setExportOpen] = useState(false);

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

  async function deleteDraft(row) {
    if (row.status !== 'DRAFT') return;
    if (!window.confirm(`Delete draft “${row.title || 'Untitled blog'}”?`)) return;
    const response = await fetch(`/api/seo/blogs/${row.id}`, { method: 'DELETE' });
    const json = await response.json().catch(() => ({}));
    setMessage(response.ok ? 'Draft deleted.' : (json.error || 'Could not delete draft.'));
    if (response.ok) { if (blogId === row.id) { setEditor(null); setBlogId(null); } await load(); }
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
      setEditor((current) => ({ ...current, status: json.status || 'PUBLISHED' }));
      setMessage('Published successfully.'); await load();
    } catch (error) { console.error('Submit blog request failed:', error); setMessage('Could not connect to the approval API.'); }
    finally { setSaving(false); }
  }

  const totalPages = Math.max(1, Math.ceil(total / limit) || 1);
  const categories = [...new Set(rows.map((r) => r.category).filter(Boolean))];
  const authors = [...new Set(rows.map((r) => r.author_name || r.author).filter(Boolean))];
  const thumb = (row) => <ContentThumbnail src={row.cover_image || row.featured_image_url} alt={row.featured_image_alt || row.title || ''} />;
  const actions = (row) => <div className="content-actions" aria-label={`Actions for ${row.title}`}>
    <a className="content-action content-action-icon content-view-action" title={row.status === 'PUBLISHED' ? 'View published blog' : 'Preview blog draft'} aria-label={row.status === 'PUBLISHED' ? 'View published blog' : 'Preview blog draft'} href={row.status === 'PUBLISHED' ? `/blog/${row.slug}` : `/seo-blog-preview/${encodeURIComponent(row.id)}`} target="_blank" rel="noopener noreferrer"><Eye aria-hidden="true" /></a>
    <button className="content-action content-action-icon content-edit-action" title="Edit blog" aria-label="Edit blog" type="button" onClick={() => openBlog(row.id)}><Pencil aria-hidden="true" /></button>
    <button className="content-action content-action-icon content-copy-action" title="Duplicate blog" aria-label="Duplicate blog" type="button" onClick={() => duplicateBlog(row.id)}><Copy aria-hidden="true" /></button>
    {row.status === 'DRAFT' && <button className="content-action content-action-icon content-delete-action" title="Delete draft" aria-label="Delete draft" type="button" onClick={() => deleteDraft(row)}><Trash2 aria-hidden="true" /></button>}
  </div>;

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
        <p className="seo-muted">Create, edit and publish MTBoss articles directly.</p>
      </div>
      <div className="cms-head-actions">
        <button className="seo-btn outline" type="button" onClick={() => setExportOpen(true)}>Export Sheet</button>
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
      <div className="cms-controls cms-controls-blogs">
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
                <td>{thumb(row)}</td>
                <td><div className="cms-title" title={row.title}>{row.title}</div><div className="cms-desc">{row.excerpt || '—'}</div></td>
                <td><span className="cms-slug" title={row.slug}>{row.slug}</span></td>
                <td>{row.category || '—'}</td>
                <td>{row.author_name || row.author || '—'}</td>
                <td><span className={`cms-status ${String(row.status).toLowerCase().includes('publish') ? 'green' : 'grey'}`}>{row.status}</span></td>
                <td>{row.updated_at ? new Date(row.updated_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</td>
                <td>{actions(row)}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={9}>No articles match these filters.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="cms-cards">
        {rows.map((row) => <article className="cms-card" key={row.id}>
          <div className="cms-card-top">{thumb(row)}<div><div className="cms-title">{row.title}</div><span className="cms-slug">/{row.slug}</span></div></div>
          <div className="cms-desc">{row.excerpt || 'No excerpt available.'}</div>
          <div className="cms-card-meta"><span className={`cms-status ${String(row.status).toLowerCase().includes('publish') ? 'green' : 'grey'}`}>{row.status}</span><span>{row.category || 'Uncategorized'}</span><span>{row.author_name || row.author || 'Unknown author'}</span></div>
          {actions(row)}
        </article>)}
        {!rows.length && <p className="seo-muted">No articles match these filters.</p>}
      </div>
      <div className="cms-pager">
        <span className="seo-muted">Page {page} of {totalPages}</span>
        <div className="cms-pager-btns">
          <button type="button" className="seo-btn secondary sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</button>
          <button type="button" className="seo-btn secondary sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      </div>
    </div>
    {exportOpen && <ExportContentModal type="blog" onClose={() => setExportOpen(false)} />}
  </main>;
}
