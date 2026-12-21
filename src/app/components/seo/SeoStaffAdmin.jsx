'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Eye, EyeOff, FileText, KeyRound, Plus, Search, ShieldCheck, Users, X } from 'lucide-react';
import { AdminButton, AdminStatCard, AdminStatusBadge } from '@/app/dashboard/AdminUI';
import styles from './SeoStaffAdmin.module.css';
import BlogArticle from '@/app/blog/BlogArticle';
import { CONTENT_PERMISSIONS, DEFAULT_SEO_PERMISSIONS as DEFAULTS, SEO_PERMISSIONS as PERMISSIONS } from '@/lib/seo-policy';

const { SEO_PAGE_VIEW, SEO_PAGE_VIEW_ALL } = CONTENT_PERMISSIONS;
const permissionLabel = (permission) => ({
  'seo.page.view_all': 'View pages from all accounts',
  'seo_staff.manage': 'Manage staff accounts',
  'seo.image_alt.edit': 'Edit image descriptions',
  'seo.schema.edit': 'Edit structured data',
}[permission] || permission.replace(/^seo\./, '').replaceAll('.', ' ').replaceAll('_', ' ').replace(/^./, (letter) => letter.toUpperCase()));
const permissionGroups = [
  { title: 'SEO pages', description: 'Page creation, editing and visibility', keys: PERMISSIONS.filter((key) => key.startsWith('seo.page.')) },
  { title: 'Blog content', description: 'Articles, drafts and submissions', keys: PERMISSIONS.filter((key) => key.startsWith('seo.blog.')) },
  { title: 'SEO optimization', description: 'Keywords, images and structured data', keys: PERMISSIONS.filter((key) => /seo\.(keyword|image_alt|schema)\./.test(key)) },
  { title: 'Technical SEO', description: 'Redirects and sitemap management', keys: PERMISSIONS.filter((key) => /seo\.(redirect|sitemap)\./.test(key)) },
  { title: 'Dashboard & reporting', description: 'Overview, audits and exports', keys: ['seo.dashboard.view', 'seo.audit.view', 'seo.export'] },
  { title: 'Publishing & imports', description: 'Import content, submit and publish', keys: ['seo.import', 'seo.submit', 'seo.publish'] },
  { title: 'Staff administration', description: 'Permission to manage staff accounts', keys: ['seo_staff.manage'] },
];
const WORK_PAGE_SIZE = 20;
const emptyForm = () => ({ fullName: '', loginId: '', email: '', phone: '', profileImage: '', password: '', confirmPassword: '', status: 'ACTIVE', permissions: DEFAULTS });

async function readJson(response) {
  const text = await response.text();
  if (!text.trim()) return { success: false, error: `The server returned an empty response (${response.status}).` };
  try { return JSON.parse(text); } catch { return { success: false, error: `The server returned an invalid response (${response.status}).` }; }
}

const formatDate = (value) => value ? new Date(value).toLocaleString() : 'Never';
export default function SeoStaffAdmin() {
  const [accounts, setAccounts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [blogReviews, setBlogReviews] = useState([]);
  const [pageReviews, setPageReviews] = useState([]);
  const [blogSummary, setBlogSummary] = useState({ total: 0 });
  const [pageSummary, setPageSummary] = useState({ total: 0 });
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [previewBlog, setPreviewBlog] = useState(null);
  const [workFilter, setWorkFilter] = useState('PAGE');
  const [search, setSearch] = useState('');
  const [workPage, setWorkPage] = useState(1);
  const [workspaceView, setWorkspaceView] = useState('STAFF');
  const [selectedStaffId, setSelectedStaffId] = useState(null);
  const [staffSearch, setStaffSearch] = useState('');

  const token = () => localStorage.getItem('admin-token') || localStorage.getItem('token') || '';
  const headers = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` });
  const showNotice = (text, type = 'error') => setNotice({ text, type });

  async function load() {
    setLoading(true);
    try {
      const responses = await Promise.all([
        fetch('/api/admin/seo-staff', { headers: headers() }),
        fetch('/api/admin/seo/reviews', { headers: headers() }),
        fetch('/api/admin/blogs/reviews', { headers: headers() }),
        fetch('/api/admin/seo-pages/reviews', { headers: headers() }),
      ]);
      const data = await Promise.all(responses.map(readJson));
      if (responses[0].ok) setAccounts(data[0].data || []); else showNotice(data[0].error || 'Could not load SEO accounts.');
      if (responses[1].ok) setReviews(data[1].data || []);
      if (responses[2].ok) { setBlogReviews(data[2].data || []); setBlogSummary(data[2].summary || { total: (data[2].data || []).length }); }
      if (responses[3].ok) { setPageReviews(data[3].data || []); setPageSummary(data[3].summary || { total: (data[3].data || []).length }); }
    } catch { showNotice('Could not connect to the SEO administration API.'); }
    finally { setLoading(false); }
  }

  useEffect(() => { void load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!formOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape' && !saving) {
        setEditing(null); setForm(emptyForm()); setFormOpen(false); setShowPassword(false);
      }
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', closeOnEscape);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener('keydown', closeOnEscape); };
  }, [formOpen, saving]);

  const toggle = (permission) => setForm((current) => {
    const permissions = new Set(current.permissions);
    if (permissions.has(permission)) {
      permissions.delete(permission);
      if (permission === SEO_PAGE_VIEW) permissions.delete(SEO_PAGE_VIEW_ALL);
    } else {
      permissions.add(permission);
      if (permission === SEO_PAGE_VIEW_ALL) permissions.add(SEO_PAGE_VIEW);
    }
    return { ...current, permissions: [...permissions] };
  });

  function startCreate() {
    setEditing(null); setForm(emptyForm()); setShowPassword(false); setNotice({ type: '', text: '' }); setFormOpen(true);
  }

  function edit(account) {
    setEditing(account.id);
    setForm({ fullName: account.full_name || '', loginId: account.login_id || '', email: account.email || '', phone: account.phone || '', profileImage: account.profile_image || '', password: '', confirmPassword: '', status: account.status || 'ACTIVE', permissions: account.permissions || [] });
    setShowPassword(false); setNotice({ type: '', text: '' }); setFormOpen(true);
  }

  function closeForm() { setEditing(null); setForm(emptyForm()); setFormOpen(false); setShowPassword(false); }

  async function save(event) {
    event.preventDefault(); setNotice({ type: '', text: '' });
    if (form.password !== form.confirmPassword) return showNotice('Passwords do not match.');
    setSaving(true);
    try {
      const response = await fetch(editing ? `/api/admin/seo-staff/${editing}` : '/api/admin/seo-staff', { method: editing ? 'PATCH' : 'POST', headers: headers(), body: JSON.stringify(form) });
      const json = await readJson(response);
      if (!response.ok) return showNotice(json.error || 'Unable to save the SEO account.');
      showNotice(editing ? 'SEO account changes saved.' : 'SEO account created successfully.', 'success');
      closeForm(); await load();
    } catch { showNotice('Could not connect to the SEO administration API.'); }
    finally { setSaving(false); }
  }

  async function accountAction(id, body, successMessage) {
    try {
      const response = await fetch(`/api/admin/seo-staff/${id}`, { method: 'PATCH', headers: headers(), body: JSON.stringify(body) });
      const json = await readJson(response);
      showNotice(response.ok ? successMessage : (json.error || 'Unable to update account.'), response.ok ? 'success' : 'error');
      if (response.ok) await load();
    } catch { showNotice('Could not connect to the SEO administration API.'); }
  }

  async function patchReview(url, body, successMessage) {
    try {
      const response = await fetch(url, { method: 'PATCH', headers: headers(), body: JSON.stringify(body) });
      const json = await readJson(response);
      showNotice(response.ok ? successMessage : (json.error || 'Unable to complete review action.'), response.ok ? 'success' : 'error');
      if (response.ok) await load();
    } catch { showNotice('Could not connect to the review API.'); }
  }

  function reviewChange(id, action) {
    let comment = '';
    if (action === 'REJECT') { comment = prompt('Reason for rejection:') || ''; if (!comment) return; }
    return patchReview(`/api/admin/seo/reviews/${id}`, { action, comment }, `Change ${action.toLowerCase()} completed.`);
  }

  function reviewPage(id, action) {
    let comment = '';
    if (action === 'REJECT' || action === 'REQUEST_CHANGES') { comment = prompt('Comment for the SEO editor:') || ''; if (!comment) return; }
    return patchReview(`/api/admin/seo-pages/reviews/${id}`, { action, comment }, `SEO page ${action.toLowerCase()} completed.`);
  }

  function reviewBlog(id, action) {
    let comment = '';
    let publishDate = '';
    if (action === 'REJECT' || action === 'REQUEST_CHANGES') { comment = prompt('Comment for the SEO editor:') || ''; if (!comment) return; }
    if (action === 'SCHEDULE') { publishDate = prompt('Future publish time (YYYY-MM-DDTHH:MM):') || ''; if (!publishDate) return; }
    return patchReview(`/api/admin/blogs/reviews/${id}`, { action, comment, publishDate }, `Blog ${action.toLowerCase()} completed.`);
  }

  const workItems = useMemo(() => [
    ...pageReviews.map((item) => ({ key: `page-${item.id}`, kind: 'PAGE', label: 'SEO Page', id: item.id, title: item.title, slug: `/${item.slug}`, status: item.status, staff: item.created_by_name || 'SEO staff', updatedAt: item.updated_at, raw: item })),
    ...blogReviews.map((item) => ({ key: `blog-${item.id}`, kind: 'BLOG', label: 'Blog', id: item.id, title: item.title, slug: item.slug, status: item.version_status || item.status, staff: item.submitted_by_name || 'SEO staff', updatedAt: item.updated_at, raw: item })),
    ...reviews.map((item) => ({ key: `other-${item.id}`, kind: 'OTHER', label: 'Other SEO', id: item.id, title: `${item.entity_type}: ${item.entity_id}`, slug: '', status: item.status, staff: item.submitted_by_name || item.submitted_by_login || 'SEO staff', updatedAt: item.updated_at, raw: item })),
  ], [pageReviews, blogReviews, reviews]);

  const filteredWork = useMemo(() => {
    const query = search.trim().toLowerCase();
    return workItems.filter((item) => (workFilter === 'ALL' || item.kind === workFilter) && (!query || [item.label, item.title, item.slug, item.status, item.staff].some((value) => String(value || '').toLowerCase().includes(query))));
  }, [workItems, workFilter, search]);

  const workTotalPages = Math.max(1, Math.ceil(filteredWork.length / WORK_PAGE_SIZE));
  const currentWorkPage = Math.min(workPage, workTotalPages);
  const paginatedWork = useMemo(() => {
    const start = (currentWorkPage - 1) * WORK_PAGE_SIZE;
    return filteredWork.slice(start, start + WORK_PAGE_SIZE);
  }, [filteredWork, currentWorkPage]);
  const workStart = filteredWork.length ? (currentWorkPage - 1) * WORK_PAGE_SIZE + 1 : 0;
  const workEnd = Math.min(currentWorkPage * WORK_PAGE_SIZE, filteredWork.length);

  const filteredAccounts = useMemo(() => {
    const query = staffSearch.trim().toLowerCase();
    return accounts.filter((account) => !query || [account.full_name, account.login_id, account.email, account.phone, account.status]
      .some((value) => String(value || '').toLowerCase().includes(query)));
  }, [accounts, staffSearch]);

  const selectedStaff = useMemo(() => accounts.find((account) => String(account.id) === String(selectedStaffId)) || null, [accounts, selectedStaffId]);

  function openStaffList() { setSelectedStaffId(null); setWorkspaceView('STAFF'); }
  function openStaffDetail(id) { setSelectedStaffId(id); setWorkspaceView('DETAIL'); }

  const input = (label, key, type = 'text', requiredOnCreate = false) => <label>{label}<input className="admin-input" type={type} required={!editing && requiredOnCreate} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} /></label>;

  function workActions(item) {
    if (item.kind === 'PAGE') return <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><a className="admin-btn" href={`/seo/pages/${item.id}`} target="_blank" rel="noreferrer">Open</a><button className="admin-btn" onClick={() => reviewPage(item.id, 'APPROVE')}>Approve</button><button className="admin-btn" onClick={() => reviewPage(item.id, 'REQUEST_CHANGES')}>Changes</button><button className="admin-btn" onClick={() => reviewPage(item.id, 'PUBLISH')}>Publish</button><button className="admin-btn" onClick={() => reviewPage(item.id, 'ARCHIVE')}>Archive</button></div>;
    if (item.kind === 'BLOG') return <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><button className="admin-btn" onClick={() => setPreviewBlog(item.raw.preview_json)}>Preview</button><button className="admin-btn" onClick={() => reviewBlog(item.id, 'APPROVE')}>Approve</button><button className="admin-btn" onClick={() => reviewBlog(item.id, 'REQUEST_CHANGES')}>Changes</button><button className="admin-btn" onClick={() => reviewBlog(item.id, 'PUBLISH')}>Publish</button><button className="admin-btn" onClick={() => reviewBlog(item.id, 'ARCHIVE')}>Archive</button></div>;
    return <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><button className="admin-btn" onClick={() => reviewChange(item.id, 'APPROVE')}>Approve</button><button className="admin-btn" onClick={() => reviewChange(item.id, 'REJECT')}>Reject</button></div>;
  }

  return <section className={styles.workspace} style={{ display: 'grid', gap: 20 }}>
    <div className="admin-card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div><h2 style={{ margin: 0 }}>SEO Staff Management</h2><p style={{ margin: '6px 0 0', color: '#667085' }}>Manage accounts, permissions, SEO pages, blogs and reviews.</p></div>
        <AdminButton onClick={startCreate}><Plus size={17} aria-hidden="true" /> Create SEO account</AdminButton>
      </div>
      {notice.text && <div role="alert" aria-live="polite" style={{ marginTop: 14, padding: '10px 12px', borderRadius: 8, background: notice.type === 'success' ? '#ecfdf3' : '#fff1f0', color: notice.type === 'success' ? '#027a48' : '#b42318', border: `1px solid ${notice.type === 'success' ? '#abefc6' : '#fecdca'}` }}>{notice.text}</div>}
    </div>

    {formOpen && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) closeForm(); }} style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'grid', placeItems: 'center', padding: 20, background: 'rgba(15, 23, 42, 0.58)', backdropFilter: 'blur(2px)' }}>
      <div className="admin-section-card" role="dialog" aria-modal="true" aria-labelledby="seo-account-modal-title" style={{ width: 'min(1120px, 96vw)', maxHeight: '92vh', overflowY: 'auto', padding: 24, border: '1px solid var(--line, #d0d5dd)', borderRadius: 16, background: 'var(--bg-surface, #ffffff)', color: 'var(--ink-900, #101828)', boxShadow: '0 24px 70px rgba(15, 23, 42, 0.35)', isolation: 'isolate' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 16 }}><div><h2 id="seo-account-modal-title" style={{ margin: 0 }}>{editing ? 'Edit SEO Account' : 'Create SEO Account'}</h2><p style={{ color: '#667085', marginBottom: 0 }}>{editing ? 'Update profile details and access, then save your changes.' : 'Create login details and choose permissions for this SEO staff member.'}</p></div><button type="button" onClick={closeForm} disabled={saving} aria-label="Close account form" style={{ border: 0, background: 'transparent', cursor: 'pointer', padding: 4 }}><X size={24} /></button></div>
      <form onSubmit={save} style={{ display: 'grid', gap: 14, marginTop: 18 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 12 }}>
          {input('Full name', 'fullName', 'text', true)}{input('Login ID (unique username)', 'loginId', 'text', true)}{input('Email (optional)', 'email', 'email')}{input('Phone (optional)', 'phone')}{input('Profile image URL (optional)', 'profileImage', 'url')}
          <label>{editing ? 'New password (optional)' : 'Initial password'}<div style={{ position: 'relative' }}><input className="admin-input" style={{ paddingRight: 46 }} type={showPassword ? 'text' : 'password'} autoComplete="new-password" required={!editing} minLength={10} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /><button type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? 'Hide new password' : 'Show new password'} title={showPassword ? 'Hide password' : 'Show password'} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', border: 0, background: 'transparent', cursor: 'pointer', padding: 4 }}>{showPassword ? <EyeOff size={19} /> : <Eye size={19} />}</button></div></label>
          <label>Confirm password<input className="admin-input" type={showPassword ? 'text' : 'password'} autoComplete="new-password" required={Boolean(form.password)} minLength={form.password ? 10 : undefined} value={form.confirmPassword} onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })} /></label>
          <label>Status<select className="admin-input" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option>ACTIVE</option><option>INACTIVE</option><option>BLOCKED</option></select></label>
        </div>
        {editing && <p style={{ margin: 0, padding: '10px 12px', borderRadius: 8, background: '#eff6ff', color: '#1e40af' }}><KeyRound size={17} style={{ verticalAlign: 'text-bottom', marginRight: 7 }} />Existing passwords are securely hashed and cannot be viewed. Enter a new password only when the admin wants to replace it.</p>}
        <fieldset className={styles.permissions}>
          <legend>Access & permissions</legend>
          <p className={styles.hint}>Choose a category to adjust access. {form.permissions.length} permissions enabled.</p>
          <div className={styles.permissionGrid}>
            {permissionGroups.map((group) => {
              const count = group.keys.filter((key) => form.permissions.includes(key)).length;
              return <details className={styles.permissionGroup} key={group.title}>
                <summary><span><strong>{group.title}</strong><small>{group.description}</small></span><span className={styles.count}>{count}/{group.keys.length}</span></summary>
                <div className={styles.permissionOptions}>{group.keys.map((permission) => <label key={permission}>
                  <input type="checkbox" checked={form.permissions.includes(permission)} onChange={() => toggle(permission)} />
                  <span>{permissionLabel(permission)}{permission === SEO_PAGE_VIEW_ALL && <small>Includes other creators&apos; pages. Leave off for own pages only.</small>}</span>
                </label>)}</div>
              </details>;
            })}
          </div>
        </fieldset>
        <div style={{ display: 'flex', gap: 8 }}><AdminButton type="submit" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Create SEO account'}</AdminButton><AdminButton variant="secondary" type="button" onClick={closeForm} disabled={saving}>Cancel</AdminButton></div>
      </form>
      </div>
    </div>}

    {workspaceView !== 'DETAIL' && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: 12 }}>
      <AdminStatCard label="SEO members" value={accounts.length} icon={Users} tone="info" helper={`${accounts.filter((item) => item.status === 'ACTIVE').length} active`} />
      <AdminStatCard label="Active accounts" value={accounts.filter((item) => item.status === 'ACTIVE').length} icon={ShieldCheck} tone="success" />
      <AdminStatCard label="SEO pages" value={pageSummary.total || pageReviews.length} icon={FileText} tone="accent" />
      <AdminStatCard label="Blogs" value={blogSummary.total || blogReviews.length} icon={BookOpen} tone="warning" />
    </div>}

    {workspaceView === 'STAFF' && <section className="admin-section-card" style={{ padding: 20, overflow: 'hidden' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 12, flexWrap: 'wrap' }}>
        <div><AdminButton variant="secondary" onClick={() => setWorkspaceView('WORK')}><ArrowLeft size={16} aria-hidden="true" /> Review content</AdminButton><h2 style={{ margin: '18px 0 4px' }}>SEO Staff Members</h2><p style={{ margin: 0, color: '#667085' }}>Select a row to view account details and management actions.</p></div>
        <label style={{ position: 'relative' }}><Search size={17} style={{ position: 'absolute', left: 11, top: 11, color: '#667085' }} aria-hidden="true" /><input className="admin-input" aria-label="Search SEO staff" placeholder="Search staff name, login or email" value={staffSearch} onChange={(event) => setStaffSearch(event.target.value)} style={{ paddingLeft: 36, minWidth: 300 }} /></label>
      </div>
      <div style={{ overflowX: 'auto', marginTop: 18 }}><table style={{ width: '100%', minWidth: 820 }}><thead><tr><th>Name</th><th>Login ID</th><th>Email / Phone</th><th>Status</th><th>Permissions</th><th>Last login</th></tr></thead><tbody>
        {filteredAccounts.map((account) => <tr key={account.id} tabIndex={0} aria-label={`Open ${account.full_name} details`} onClick={() => openStaffDetail(account.id)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openStaffDetail(account.id); } }} style={{ cursor: 'pointer' }}>
          <td><div className={styles.member}><span className={styles.avatar}>{(account.full_name || account.login_id || "S").slice(0, 1).toUpperCase()}</span><strong>{account.full_name}</strong></div></td><td>{account.login_id}</td><td>{account.email || 'No email'}<small style={{ display: 'block', marginTop: 4 }}>{account.phone || 'No phone'}</small></td><td><AdminStatusBadge status={account.status}>{account.status}</AdminStatusBadge></td><td><span className={styles.count}>{(account.permissions || []).length} enabled</span></td><td>{formatDate(account.last_login_at)}</td>
        </tr>)}
        {!loading && !filteredAccounts.length && <tr><td colSpan="6" style={{ textAlign: 'center', padding: 28 }}>No matching SEO staff members found.</td></tr>}
        {loading && <tr><td colSpan="6" style={{ textAlign: 'center', padding: 28 }}>Loading members...</td></tr>}
      </tbody></table></div>
    </section>}

    {workspaceView === 'DETAIL' && selectedStaff && <section className="admin-section-card" style={{ padding: 20 }}>
      <AdminButton variant="secondary" onClick={openStaffList}><ArrowLeft size={16} aria-hidden="true" /> Back to SEO staff</AdminButton>
      <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', gap: 18, flexWrap: 'wrap', marginTop: 20 }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>{selectedStaff.profile_image ? <span role="img" aria-label={`${selectedStaff.full_name} profile`} style={{ width: 64, height: 64, display: 'block', borderRadius: '50%', backgroundImage: `url(${selectedStaff.profile_image})`, backgroundSize: 'cover', backgroundPosition: 'center' }} /> : <span style={{ width: 64, height: 64, display: 'grid', placeItems: 'center', borderRadius: '50%', background: '#e8f0ff', color: '#175cd3' }}><Users size={28} /></span>}<div><h2 style={{ margin: 0 }}>{selectedStaff.full_name}</h2><p style={{ margin: '6px 0 0', color: '#667085' }}>{selectedStaff.login_id}</p></div></div>
        <AdminStatusBadge status={selectedStaff.status}>{selectedStaff.status}</AdminStatusBadge>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: 12, marginTop: 22 }}>
        <div><small style={{ color: '#667085' }}>Email</small><p style={{ margin: '5px 0 0' }}>{selectedStaff.email || 'Not provided'}</p></div><div><small style={{ color: '#667085' }}>Phone</small><p style={{ margin: '5px 0 0' }}>{selectedStaff.phone || 'Not provided'}</p></div><div><small style={{ color: '#667085' }}>Last login</small><p style={{ margin: '5px 0 0' }}>{formatDate(selectedStaff.last_login_at)}</p></div><div><small style={{ color: '#667085' }}>Created</small><p style={{ margin: '5px 0 0' }}>{formatDate(selectedStaff.created_at)}</p></div>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 24 }}><AdminButton onClick={() => edit(selectedStaff)}>Open / Edit</AdminButton><AdminButton variant="secondary" onClick={() => edit(selectedStaff)}><KeyRound size={15} aria-hidden="true" /> Set new password</AdminButton><AdminButton variant="secondary" onClick={() => accountAction(selectedStaff.id, { status: selectedStaff.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' }, selectedStaff.status === 'ACTIVE' ? 'Account deactivated.' : 'Account activated.')}>{selectedStaff.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}</AdminButton><AdminButton variant="secondary" onClick={() => accountAction(selectedStaff.id, { forceLogout: true }, 'All staff sessions were signed out.')}>Force logout</AdminButton></div>
      <div style={{ marginTop: 24 }}><h3>Access overview</h3><p className={styles.hint}>Expand a category to see assigned permissions.</p><div className={styles.permissionGrid}>{permissionGroups.map((group) => {
        const assigned = group.keys.filter((key) => (selectedStaff.permissions || []).includes(key));
        return <details className={styles.permissionGroup} key={group.title}><summary><span><strong>{group.title}</strong><small>{assigned.length ? `${assigned.length} permissions enabled` : 'No access'}</small></span></summary><div className={styles.permissionOptions}>{assigned.length ? assigned.map((key) => <span key={key}>{permissionLabel(key)}</span>) : <span className={styles.hint}>No permissions assigned.</span>}</div></details>;
      })}</div></div>
    </section>}

    {workspaceView === 'DETAIL' && !selectedStaff && !loading && <section className="admin-section-card" style={{ padding: 24 }}><p>This SEO staff account is no longer available.</p><AdminButton variant="secondary" onClick={openStaffList}>Back to SEO staff</AdminButton></section>}

    {workspaceView === 'WORK' && <div className="admin-card" style={{ padding: 20, overflow: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'end' }}><div><h2 style={{ margin: 0 }}>SEO & Blog Work</h2><p style={{ color: '#667085', marginBottom: 0 }}>Search and review SEO pages, blogs and other SEO changes.</p></div><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <label style={{ position: 'relative' }}><Search size={17} style={{ position: 'absolute', left: 11, top: 11, color: '#667085' }} aria-hidden="true" /><input className="admin-input" aria-label="Search SEO and blog work" placeholder="Search SEO pages or blogs" value={search} onChange={(event) => { setSearch(event.target.value); setWorkPage(1); }} style={{ paddingLeft: 36, minWidth: 270 }} /></label>
        <select className="admin-input" aria-label="Filter work type" value={workFilter} onChange={(event) => { setWorkFilter(event.target.value); setWorkPage(1); }}><option value="ALL">All work</option><option value="PAGE">SEO pages</option><option value="BLOG">Blogs</option><option value="OTHER">Other SEO</option></select>
        <AdminButton variant="secondary" onClick={openStaffList}><Users size={16} aria-hidden="true" /> SEO Staff</AdminButton>
      </div></div>
      <div style={{ overflowX: 'auto', marginTop: 16 }}><table style={{ width: '100%', minWidth: 900 }}><thead><tr><th>Type</th><th>Title / Slug</th><th>Status</th><th>SEO member</th><th>Updated</th><th>Actions</th></tr></thead><tbody>{paginatedWork.map((item) => <tr key={item.key}><td><AdminStatusBadge tone={item.kind === 'BLOG' ? 'warning' : item.kind === 'PAGE' ? 'accent' : 'info'}>{item.label}</AdminStatusBadge></td><td><strong>{item.title}</strong>{item.slug && <small style={{ display: 'block', marginTop: 4 }}>{item.slug}</small>}</td><td>{item.status}</td><td>{item.staff}</td><td>{formatDate(item.updatedAt)}</td><td>{workActions(item)}</td></tr>)}{!filteredWork.length && <tr><td colSpan="6" style={{ textAlign: 'center', padding: 28 }}>No matching SEO or blog work found.</td></tr>}</tbody></table></div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginTop: 16, paddingTop: 14, borderTop: '1px solid #e4e7ec' }}>
        <span style={{ color: '#667085', fontSize: 14 }}>Showing {workStart}-{workEnd} of {filteredWork.length} entries · 20 per page</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><AdminButton variant="secondary" disabled={currentWorkPage <= 1} onClick={() => setWorkPage((page) => Math.max(1, page - 1))}>Previous</AdminButton><span aria-live="polite" style={{ minWidth: 92, textAlign: 'center' }}>Page {currentWorkPage} of {workTotalPages}</span><AdminButton variant="secondary" disabled={currentWorkPage >= workTotalPages} onClick={() => setWorkPage((page) => Math.min(workTotalPages, page + 1))}>Next</AdminButton></div>
      </div>
    </div>}

    {previewBlog && <div className="admin-card" style={{ padding: 20 }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><strong>Blog draft preview</strong><button className="admin-btn" onClick={() => setPreviewBlog(null)}>Close</button></div><div style={{ marginTop: 14, border: '1px solid #d8dee9', borderRadius: 12, overflow: 'hidden' }}><BlogArticle embedded blog={{ ...previewBlog, author_name: previewBlog.author_name || previewBlog.author, cover_image: previewBlog.cover_image || previewBlog.featuredImageUrl, featured_image_alt: previewBlog.featured_image_alt || previewBlog.featuredImageAlt, read_time: previewBlog.read_time || previewBlog.readTime, publish_date: previewBlog.publish_date || previewBlog.publishDate, sections_json: previewBlog.sections_json || previewBlog.sections, render_source: (previewBlog.sections_json || previewBlog.sections)?.length ? 'blocks' : previewBlog.render_source }} /></div></div>}
  </section>;
}

