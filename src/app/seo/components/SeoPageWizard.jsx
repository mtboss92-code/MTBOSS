'use client';

import { useContext, useEffect, useMemo, useState } from 'react';
import { SeoStaffContext } from './SeoStaffContext';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Braces, CheckCircle2, ChevronLeft, ChevronRight, Eye, FileSearch, FileText, Image as ImageIcon, Link2, Plus, RotateCcw, Save, Send, Sparkles, Trash2, Wrench } from 'lucide-react';
import ContentSectionBuilder, { ContentRichTextEditor } from './ContentSectionBuilder';
import ContentFaqImport from './ContentFaqImport';
import '../seo-pages.css';
import { mergeEditorial } from '@/lib/seo-editorial';
import { buildAutoSchema } from '@/app/components/seo-pages/seoPageSchema';
import {
  emptyFaq, emptyPage, emptySection, normalizePage, parseSchemaText, readJson, schemaToText, slugify, statusMeta, stripSchemaScriptTags, toPayload, uid,
} from './seoPageShared';

const HERO_IMAGES = [
  ['Building interior', 'https://res.cloudinary.com/kokjkyt6/image/upload/v1792569132/interior.jpg'],
  ['Architecture', 'https://res.cloudinary.com/kokjkyt6/image/upload/v1792568833/architect.jpg'],
  ['Civil construction', 'https://res.cloudinary.com/kokjkyt6/image/upload/v1792838174/civil_construction.jpg'],
  ['Waterproofing', 'https://res.cloudinary.com/kokjkyt6/image/upload/v1792560819/waterproofing.jpg'],
];
const TABS = [
  'SEO & Metadata',
  'Hero Banner',
  'Content & FAQs',
  'Related Services',
  'Related Links',
  'Schema (JSON-LD)',
];
const TAB_ICONS = [FileSearch, ImageIcon, FileText, Wrench, Link2, Braces];

const draftKey = (staffId, id) => `mtboss-seo-page-draft-${staffId}-${id || 'new'}`;

async function uploadSeoImage(file) {
  const form = new FormData();
  form.append('file', file);
  form.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET);
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  if (!cloud || !process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET) throw new Error('Image upload is not configured. Paste an image URL instead.');
  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: 'POST', body: form });
  const data = await response.json();
  if (!response.ok || !data.secure_url) throw new Error(data.error?.message || 'Image upload failed.');
  return data.secure_url;
}

function readDraftFlag(key) {
  try { return Boolean(typeof window !== 'undefined' && localStorage.getItem(key)); } catch { return false; }
}

function CharCount({ value, max, softMin, softMax }) {
  const len = String(value || '').length;
  const warn = (softMin && len && len < softMin) || (softMax && len > softMax);
  return <span className={`seo-char ${warn ? 'warn' : ''}`}>{len}/{max}{!len ? ' (empty)' : ''}</span>;
}

export default function SeoPageWizard({ pageId = null, initialMapped = null }) {
  const router = useRouter();
  const staff = useContext(SeoStaffContext);
  const [tab, setTab] = useState(0);
  const [page, setPage] = useState(() => normalizePage(initialMapped || emptyPage()));
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [importBusy, setImportBusy] = useState(false);
  const [draftDismissed, setDraftDismissed] = useState(false);
  const [services, setServices] = useState([]);
  const [quickServices, setQuickServices] = useState([]);
  const [cityServicePages, setCityServicePages] = useState([]);
  const [serviceCities, setServiceCities] = useState([]);
  const [selectedServiceCity, setSelectedServiceCity] = useState('');
  const [serviceKindFilter, setServiceKindFilter] = useState('all');
  const [serviceSearch, setServiceSearch] = useState('');
  const [selectedLinkCity, setSelectedLinkCity] = useState('');
  const [linkKindFilter, setLinkKindFilter] = useState('all');
  const [showManualServiceForm, setShowManualServiceForm] = useState(false);
  const [manualServiceTitle, setManualServiceTitle] = useState('');
  const [manualServicePath, setManualServicePath] = useState('');
  const [manualServiceDesc, setManualServiceDesc] = useState('');
  const [linkSearch, setLinkSearch] = useState('');
  const [linkResults, setLinkResults] = useState([]);
  const [showManualLinkForm, setShowManualLinkForm] = useState(false);
  const [manualLinkTitle, setManualLinkTitle] = useState('');
  const [manualLinkHref, setManualLinkHref] = useState('');
  const [schemaText, setSchemaText] = useState(() => {
    const n = normalizePage(initialMapped || emptyPage());
    return schemaToText(n.schemaJson || n.schema);
  });
  const currentId = pageId || page.id || null;
  const [editorial,setEditorial] = useState(null);
  const draftStorageKey = draftKey(staff?.id, currentId);
  const ready = !!staff && (!pageId || String(page.id) === String(pageId));
  const hasLocalDraft = useMemo(() => ready && readDraftFlag(draftStorageKey), [draftStorageKey, ready]);
  const draftBanner = hasLocalDraft && !draftDismissed && !initialMapped;

  const setField = (key, value) => setPage((prev) => {
    const next = { ...prev, [key]: value };
    const sectionKey = {
      showQuickHomeServices: 'quickHomeServices',
      showConstructionServices: 'constructionServices',
      showFreePlanningTool: 'freePlanningTool',
      showFooter: 'footer',
    }[key];
    if (sectionKey) next.enabledDefaultSections = { ...prev.enabledDefaultSections, [sectionKey]: value };
    if (key === 'slug' && !String(prev.canonicalUrl || '').trim()) next.canonicalUrl = `https://www.MTBOSS.in/${slugify(value)}`;
    if (key === 'title' && !String(prev.slug || '').trim() && !String(prev.canonicalUrl || '').trim()) next.canonicalUrl = `https://www.MTBOSS.in/${slugify(value)}`;
    return next;
  });
  const setHero = (key, value) => setPage((prev) => ({ ...prev, hero: { ...prev.hero, [key]: value, ...(key === 'h1' ? { imageAlt: value } : {}) } }));

  useEffect(() => {
    if (!staff?.id || initialMapped || !pageId) return undefined;
    let cancelled = false;
    (async () => {
      const response = await fetch(`/api/seo/pages/${pageId}`);
      const json = await readJson(response);
      if (cancelled) return;
      if (response.ok) {
        if (!json.canEdit) {
          router.replace(`/seo-page-preview/${encodeURIComponent(pageId)}`);
          return;
        }
        const loaded = normalizePage(json.data);
        setEditorial(json.editorial);
        if (json.editorial?.draft) {
          Object.assign(loaded,json.editorial.draft,{_importFields:Object.keys(json.editorial.draft),
          _confirmEmpty:Object.keys(json.editorial.draft).filter(k=>Array.isArray(json.editorial.draft[k])&&!json.editorial.draft[k].length)});
        }
        setPage(loaded);
        setSchemaText(schemaToText(loaded.schemaJson || loaded.schema));
      } else setMessage(json.error || 'Could not load the page.');
    })().catch(() => { if (!cancelled) setMessage('Could not load the page.'); });
    return () => { cancelled = true; };
  }, [pageId, initialMapped, router, staff?.id]);

  useEffect(() => {
    if (!ready || draftBanner) return;
    const timer = setTimeout(() => {
      try { localStorage.setItem(draftStorageKey, JSON.stringify(page)); } catch { /* ignore */ }
    }, 500);
    return () => clearTimeout(timer);
  }, [page, draftStorageKey, ready, draftBanner]);

  useEffect(() => {
    if (!staff?.id) return undefined;
    let cancelled = false;
    fetch('/api/seo/entities?type=SERVICE')
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        setServices(Array.isArray(d.data) ? d.data : []);
        setQuickServices(Array.isArray(d.quickServices) ? d.quickServices : []);
        setCityServicePages(Array.isArray(d.cityPages) ? d.cityPages : []);
        setServiceCities(Array.isArray(d.cities) ? d.cities : []);
      })
      .catch(() => {
        if (cancelled) return;
        setServices([]);
        setQuickServices([]);
        setCityServicePages([]);
      });
    return () => { cancelled = true; };
  }, [staff?.id]);

  useEffect(() => {
    if (tab !== 4) return;
    const timer = setTimeout(async () => {
      const search = linkSearch.trim();
      const pageQuery = new URLSearchParams({ status: 'PUBLISHED', limit: '100' });
      if (search) pageQuery.set('search', search);
      const blogQuery = search ? `?search=${encodeURIComponent(search)}&limit=100` : '?limit=100';
      const [pagesResult, blogsResult] = await Promise.allSettled([
        fetch(`/api/seo/pages?${pageQuery.toString()}`),
        fetch(`/api/seo/blogs${blogQuery}`),
      ]);
      const readSettled = async (result) => result.status === 'fulfilled' ? readJson(result.value).catch(() => ({})) : {};
      const [pagesJson, blogsJson] = await Promise.all([readSettled(pagesResult), readSettled(blogsResult)]);
      const pages = (pagesJson.data || pagesJson.rows || []).map((item) => ({ type: 'page', id: item.id, title: item.title || item.slug, slug: item.slug, href: `/${item.slug}` }));
      const blogs = (blogsJson.data || []).map((item) => ({ type: 'blog', id: item.id, title: item.title || item.slug, slug: item.slug, href: `/blog/${item.slug}` }));
      setLinkResults([...pages, ...blogs].filter((item) => String(item.id) !== String(currentId)));
    }, 250);
    return () => clearTimeout(timer);
  }, [linkSearch, tab, currentId]);

  const restoreDraft = () => {
    try {
      const raw = localStorage.getItem(draftStorageKey);
      if (!raw) return;
      const loaded = normalizePage(JSON.parse(raw));
      setPage(loaded);
      setSchemaText(schemaToText(loaded.schemaJson || loaded.schema));
      setDraftDismissed(true);
      setMessage('Draft restored.');
    } catch { setMessage('Could not restore the draft.'); }
  };

  const discardDraft = () => {
    localStorage.removeItem(draftStorageKey);
    setDraftDismissed(true);
    setMessage('Local draft discarded.');
  };

  function handlePreviewClick() {
    const staffKey = staff?.id || 'staff';
    const previewKey = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    try {
      const storageKey = `mtboss-seo-preview-${staffKey}-${previewKey}`;
      const selectedPrimaryServices = (services || [])
        .filter((item) => page.relatedServiceIds.includes(Number(item.id)))
        .map((item) => ({
          id: Number(item.id) || item.id,
          slug: item.slug,
          title: item.label || item.title,
          description: item.description || '',
          href: item.href,
        }));
      const previewPayload = normalizePage({
        ...page,
        schemaJson: schemaText,
        relatedServices: selectedPrimaryServices,
      });
      previewPayload._editHref = currentId ? `/seo/pages/${currentId}` : '/seo/pages/new';
      localStorage.setItem(storageKey, JSON.stringify(previewPayload));
      const opened = window.open(`/seo-page-preview/draft?preview=${encodeURIComponent(previewKey)}`, '_blank');
      if (!opened) {
        localStorage.removeItem(storageKey);
        setMessage('Preview could not open in a new tab. Allow pop-ups for this site and try again.');
      }
    } catch {
      setMessage('Could not prepare the preview. Please save the draft and try again.');
    }
  }

  async function saveDraft() {
    if (page._importFields?.length) return storeImport('draft');
    setMessage('');
    if (stripSchemaScriptTags(schemaText)) {
      const parsed = parseSchemaText(schemaText);
      if (parsed.error || !parsed.value) {
        setMessage(`Invalid JSON-LD Schema: ${parsed.error || 'Check syntax in tab 6.'}`);
        return null;
      }
    }
    setSaving(true);
    const payload = toPayload({ ...page, schemaJson: schemaText, schema: schemaText });
    if (!payload.slug && payload.title) payload.slug = slugify(payload.title);
    const response = await fetch(currentId ? `/api/seo/pages/${currentId}` : '/api/seo/pages', {
      method: currentId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await readJson(response);
    setSaving(false);
    if (!response.ok) {
      setMessage(json.errors?.length ? json.errors.join(' ') : (json.error || 'Could not save.'));
      return null;
    }
    if (!currentId && json.data?.id) {
      localStorage.removeItem(draftStorageKey);
      router.replace(`/seo/pages/${json.data.id}`);
    }
    setPage((prev) => ({ ...prev, id: json.data?.id || prev.id, status: json.data?.status || 'DRAFT', slug: json.data?.slug || prev.slug }));
    setMessage('Draft saved.');
    return json.data;
  }

  async function submit() {
    if (page._importFields?.length) return storeImport('publish');
    const saved = await saveDraft();
    if (saved === null) return;
    const id = saved?.id || currentId;
    if (!id) return setMessage('Save the draft before submitting.');
    setSaving(true);
    const response = await fetch(`/api/seo/pages/${id}/submit`, { method: 'POST' });
    const json = await readJson(response);
    setSaving(false);
    setMessage(response.ok ? 'Page published successfully.' : (json.errors?.length ? json.errors.join(' ') : (json.error || 'Could not publish page.')));
    if (response.ok) {
      localStorage.removeItem(draftKey(staff.id, id));
      router.replace('/seo/pages');
    }
  }

  async function storeImport(action) {
    if (saving) return;
    if (action === 'rollback' && !window.confirm('Restore the previous published content for this page?')) return;
    setSaving(true);
    try {
      const response = await fetch(`/api/seo/pages/${currentId}/content-import`,{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({action,revision:editorial.revision,confirmEmpty:page._confirmEmpty,
          patch:Object.fromEntries((page._importFields || []).map(k=>[k,page[k]]))}),
      });
      const result = await readJson(response);
      if (!response.ok) throw Error(result.error || 'Could not save content.');
      setEditorial(prev=>({...prev,revision:result.revision}));
      if (action === 'draft') setMessage('Content import draft saved. The live page is unchanged.');
      else { localStorage.removeItem(draftStorageKey); router.replace('/seo/pages'); }
    } catch(e) {setMessage(e.message);} finally {setSaving(false);}
  }

  async function deletePage() {
    if (!currentId) return;
    if (!window.confirm(`Delete SEO page “${page.title || 'Untitled page'}”?`)) return;
    setSaving(true); setMessage('');
    const response = await fetch(`/api/seo/pages/${currentId}`, { method: 'DELETE' });
    const json = await readJson(response);
    setSaving(false);
    if (!response.ok) return setMessage(json.error || 'Could not delete page.');
    localStorage.removeItem(draftStorageKey);
    router.replace('/seo/pages');
  }

  if (!ready) return <div role="status">{message || 'Loading SEO page…'}</div>;

  const matchesServiceFilter = (item) => {
    const term = serviceSearch.trim().toLowerCase();
    const hay = `${item.label || item.title || ''} ${item.slug || ''} ${item.description || ''} ${(item.cities || []).join(' ')}`.toLowerCase();
    if (term && !hay.includes(term)) return false;
    return true;
  };

  const filteredPrimaryServices = (serviceKindFilter === 'all' || serviceKindFilter === 'primary')
    ? (services || []).filter(matchesServiceFilter)
    : [];
  const filteredQuickServices = (serviceKindFilter === 'all' || serviceKindFilter === 'quick')
    ? (quickServices || []).filter(matchesServiceFilter)
    : [];
  void selectedServiceCity;
  void setSelectedServiceCity;

  const toggleManualServiceCard = (item) => {
    const href = item.href || (item.slug ? `https://www.mtboss.in/${item.slug}` : '');
    if (!href) return;
    const exists = manualServices.some((svc) => svc.href === href);
    setField(
      'manualServices',
      exists
        ? manualServices.filter((svc) => svc.href !== href)
        : [...manualServices, { id: uid('msvc'), title: item.label || item.title || item.slug, href, description: item.description || '' }]
    );
  };

  const cleanedSchemaText = stripSchemaScriptTags(schemaText);
  const parsedSchemaStatus = cleanedSchemaText ? parseSchemaText(schemaText) : { value: null, error: '' };
  const schemaStatus = !cleanedSchemaText
    ? { state: 'auto', text: 'Blank — auto JSON-LD schema will be generated on publish.' }
    : (parsedSchemaStatus.error || !parsedSchemaStatus.value
      ? { state: 'invalid', text: parsedSchemaStatus.error || 'Invalid JSON syntax.' }
      : { state: 'valid', text: 'Valid JSON-LD schema ready to save.' });

  const manualServices = Array.isArray(page.manualServices) ? page.manualServices : [];

  const addManualService = () => {
    const title = manualServiceTitle.trim();
    const rawPath = manualServicePath.trim();
    if (!title && !rawPath) {
      setMessage('Enter a service title and URL path under https://www.mtboss.in/.');
      return;
    }
    const href = /^https?:\/\//i.test(rawPath)
      ? rawPath
      : `https://www.mtboss.in/${rawPath.replace(/^\/+/, '')}`;
    const nextItem = {
      id: uid('msvc'),
      title: title || rawPath.replace(/^\/+/, ''),
      href,
      description: manualServiceDesc.trim(),
    };
    setField('manualServices', [...manualServices, nextItem]);
    setManualServiceTitle('');
    setManualServicePath('');
    setManualServiceDesc('');
    setMessage('Manual service added.');
  };

  const addManualLink = () => {
    const title = manualLinkTitle.trim();
    const href = manualLinkHref.trim();
    if (!title || !href) {
      setMessage('Enter both link title and URL/path.');
      return;
    }
    setField('relatedLinks', [...page.relatedLinks, { type: 'manual', title, href, id: uid('link') }]);
    setManualLinkTitle('');
    setManualLinkHref('');
    setMessage('Manual link added.');
  };

  const pathPreview = `/${page.slug || '[slug]'}`;
  const [statusLabel, statusTone] = statusMeta(page.status);

  return (
    <div className="cms-wizard seo-page-wizard">
      <header className="cms-editor-head seo-page-editor-head">
        <div className="cms-editor-title">
          <Link className="cms-back" href="/seo/pages"><ArrowLeft aria-hidden="true" />Back</Link>
          <div>
            <div className="cms-title-line"><h1>{currentId ? 'Edit SEO Page' : 'Add New SEO Page'}</h1><span className={`cms-status ${statusTone}`}>{statusLabel}</span></div>
            <p className="seo-page-path">Public path: <code>{pathPreview}</code><button type="button" className="cms-discard" onClick={discardDraft}>Discard local draft</button></p>
          </div>
        </div>
        <div className="cms-editor-actions">
          <button type="button" className="seo-btn outline" onClick={handlePreviewClick}><Eye aria-hidden="true" />Preview</button>
          <button type="button" className="seo-btn secondary" disabled={saving || importBusy} onClick={saveDraft}><Save aria-hidden="true" />{saving ? 'Saving…' : 'Save Draft'}</button>
          <button type="button" className="seo-btn" disabled={saving || importBusy} onClick={submit}><Send aria-hidden="true" />{saving ? 'Publishing…' : 'Publish'}</button>
          {currentId && ready && editorial && staff?.permissions?.includes('seo.page.import') && <ContentFaqImport page={page} revision={editorial.revision} disabled={saving || importBusy} onBusyChange={setImportBusy} placement="header"
            canRollback={editorial.canRollback && staff.permissions.includes('seo.page.submit')}
            onRollback={()=>storeImport('rollback')} onApply={patch=>{
              setPage(prev=>({...prev,...mergeEditorial(prev,patch),_importFields:[...new Set([...(prev._importFields || []),...Object.keys(patch)])]}));
              setDraftDismissed(true); setMessage('Imported content updated. Review and click Publish.');
              setTab(2);
            }}/>}
        </div>
      </header>
{message && <div className={`seo-alert ${/saved|Submitted|Published|restored|valid|Formatted|generated|cleared|added|removed/i.test(message) ? 'seo-success' : ''}`}>{message}</div>}
      {draftBanner && <div className="seo-draft-banner">
        <div><RotateCcw aria-hidden="true" /><span><strong>Unsaved local draft found</strong><small>Restore locally saved changes or continue with the current version.</small></span></div>
        <div><button type="button" className="seo-btn outline" onClick={restoreDraft}>Restore draft</button><button type="button" className="seo-draft-dismiss" onClick={() => setDraftDismissed(true)}>Not now</button></div>
      </div>}

      <div className="cms-wizard-tabs">
        {TABS.map((label, index) => {
          const Icon = TAB_ICONS[index];
          return <button key={label} type="button" className={tab === index ? 'on' : ''} aria-current={tab === index ? 'step' : undefined} onClick={() => setTab(index)}><Icon aria-hidden="true" /><span>{index + 1}. {label}</span></button>;
        })}
      </div>

      <div className="cms-editor-card seo-form">
        {tab === 0 && <>
          <div className="cms-section-heading"><h2>Search Engine Optimization & Indexing</h2><p>Set the page identity, search snippet, keywords and indexing preferences.</p></div>
          <div className="seo-row">
            <label>Page Title<input className="seo-input" placeholder="e.g. Interior Design Services in Moradabad" value={page.title} onChange={(e) => { setField('title', e.target.value); if (!page.slug) setField('slug', slugify(e.target.value)); }} /></label>
            <label>URL Slug *<div className="cms-slug-input"><span>/</span><input className="seo-input" placeholder="interior-design-moradabad" value={page.slug} onChange={(e) => setField('slug', slugify(e.target.value))} /></div></label>
          </div>
          <label>Short Description<textarea className="seo-textarea tall" placeholder="Write a short summary used in page listings and previews." value={page.shortDescription} onChange={(e) => setField('shortDescription', e.target.value)} /></label>
          <hr className="cms-divider" />
          <label>Meta Title <CharCount value={page.metaTitle} max={60} softMin={50} softMax={60} /><input className="seo-input" value={page.metaTitle} onChange={(e) => setField('metaTitle', e.target.value)} /></label>
          <label>Meta Description <CharCount value={page.metaDescription} max={160} softMin={140} softMax={160} /><textarea className="seo-textarea" value={page.metaDescription} onChange={(e) => setField('metaDescription', e.target.value)} /></label>
          <div className="seo-row">
            <label>Primary Keyword<input className="seo-input" value={page.focusKeyword} onChange={(e) => setField('focusKeyword', e.target.value)} /></label>
            <label>Secondary Keywords<input className="seo-input" value={page.secondaryKeywords} onChange={(e) => setField('secondaryKeywords', e.target.value)} /></label>
          </div>
          <label>Canonical URL<input className="seo-input" value={page.canonicalUrl} onChange={(e) => setField('canonicalUrl', e.target.value)} /></label>
          <div className="seo-row">
            <label>Open Graph Title<input className="seo-input" value={page.ogTitle} onChange={(e) => setField('ogTitle', e.target.value)} /></label>
            <label>Open Graph Image URL<input className="seo-input" value={page.ogImageUrl} onChange={(e) => setField('ogImageUrl', e.target.value)} /></label>
          </div>
          <label>Open Graph Description<textarea className="seo-textarea" value={page.ogDescription} onChange={(e) => setField('ogDescription', e.target.value)} /></label>
          <div className="seo-row">
            <label className="seo-check"><input type="checkbox" checked={page.robotsIndex !== false} onChange={(e) => setField('robotsIndex', e.target.checked)} /> Index</label>
            <label className="seo-check"><input type="checkbox" checked={page.robotsFollow !== false} onChange={(e) => setField('robotsFollow', e.target.checked)} /> Follow</label>
          </div>
        </>}

        {tab === 1 && <>
          <div className="cms-section-heading"><h2>Hero Banner & Primary Call to Action</h2><p>Configure the first section visitors see at the top of the landing page.</p></div>
          <label>Enquiry Form<select className="seo-select" value={page.hero.formType || ''} onChange={(e) => setHero('formType', e.target.value || null)}><option value="">Keep existing Service / Franchise forms</option><option value="service">Service Enquiry</option><option value="franchise">Franchise Enquiry</option><option value="materials">Materials Enquiry</option></select><span className="seo-muted">Only the selected form will appear on this SEO page.</span></label>
          <label>Hero Badge / Pill Text<input className="seo-input" value={page.hero.badge} onChange={(e) => setHero('badge', e.target.value)} /></label>
          <label>H1 Page Title<input className="seo-input" value={page.hero.h1} onChange={(e) => setHero('h1', e.target.value)} /></label>
          <label>Hero Subtitle<textarea className="seo-textarea" value={page.hero.subtitle} onChange={(e) => setHero('subtitle', e.target.value)} /></label>
          <label>Hero Description<textarea className="seo-textarea" value={page.hero.description} onChange={(e) => setHero('description', e.target.value)} /></label>
          <div className="seo-row">
            <label>Hero Image URL<select className="seo-input" value={page.hero.imageUrl} onChange={(e) => setHero('imageUrl', e.target.value)}>
              {!HERO_IMAGES.some(([, url]) => url === page.hero.imageUrl) && <option value={page.hero.imageUrl}>{page.hero.imageUrl ? 'Current image' : 'Select banner image'}</option>}
              {HERO_IMAGES.map(([label, url]) => <option key={url} value={url}>{label}</option>)}
            </select></label>
            <label>Hero Image Alt<input className="seo-input" value={page.hero.h1 || page.title || ''} readOnly /></label>
          </div>
          <div className="seo-row">
            <label>Upload Hero Image<input className="seo-input" type="file" accept="image/*" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; try { setHero('imageUrl', await uploadSeoImage(file)); } catch (error) { setMessage(error.message); } finally { e.target.value = ''; } }} /></label>
            <label>Hero Background Color<div className="seo-color-field"><input type="color" value={page.hero.backgroundColor || '#0b1629'} onChange={(e) => setHero('backgroundColor', e.target.value)} /><input className="seo-input" value={page.hero.backgroundColor || '#0b1629'} onChange={(e) => setHero('backgroundColor', e.target.value)} /></div></label>
          </div>
          <div className="seo-row">
            <label>Primary Button Text<input className="seo-input" value={page.hero.primaryCtaText} onChange={(e) => setHero('primaryCtaText', e.target.value)} /></label>
            <label>Primary Button Action<select className="seo-select" value={page.hero.primaryCtaHref === '#enquiry' ? 'appointment' : 'custom'} onChange={(e) => setHero('primaryCtaHref', e.target.value === 'appointment' ? '#enquiry' : (page.hero.primaryCtaHref === '#enquiry' ? '' : page.hero.primaryCtaHref))}><option value="appointment">Scroll to Book an Appointment form on this page</option><option value="custom">Open a custom URL</option></select></label>
          </div>
          {page.hero.primaryCtaHref !== '#enquiry' && <label>Custom Primary Button Link<input className="seo-input" placeholder="/contact or https://example.com" value={page.hero.primaryCtaHref} onChange={(e) => setHero('primaryCtaHref', e.target.value)} /></label>}
          <div className="seo-row">
            <label>Secondary Button Text<input className="seo-input" value={page.hero.secondaryCtaText} onChange={(e) => setHero('secondaryCtaText', e.target.value)} /></label>
            <label>Secondary Button Link<input className="seo-input" value={page.hero.secondaryCtaHref} onChange={(e) => setHero('secondaryCtaHref', e.target.value)} /></label>
          </div>
          <div className="seo-toolbar"><h3>Hero Stat Chips</h3><button type="button" className="seo-btn secondary" onClick={() => setHero('stats', [...(page.hero.stats || []), { label: '', value: '' }])}>+ Add Stat Chip</button></div>
          {(page.hero.stats || []).map((stat, index) => (
            <div className="seo-row" key={`stat-${index}`}>
              <input className="seo-input" placeholder="Label" value={stat.label} onChange={(e) => setHero('stats', page.hero.stats.map((item, i) => i === index ? { ...item, label: e.target.value } : item))} />
              <input className="seo-input" placeholder="Value" value={stat.value} onChange={(e) => setHero('stats', page.hero.stats.map((item, i) => i === index ? { ...item, value: e.target.value } : item))} />
              <button type="button" className="seo-btn danger" onClick={() => setHero('stats', page.hero.stats.filter((_, i) => i !== index))}>Delete</button>
            </div>
          ))}
        </>}

        {tab === 2 && <>
          <div id="seo-content-sections-editor" style={{scrollMarginTop:120}} />
          <ContentSectionBuilder
            sections={page.contentSections}
            onChange={(contentSections) => setField('contentSections', contentSections)}
            createSection={() => emptySection()}
          />
          <hr className="cms-divider" />
          <div className="cms-section-heading"><h2>Contact Details</h2><p>This highlighted contact block is rendered after content sections and before FAQs. Keep fixed MTBOSS contact details unchanged unless officially updated.</p></div>
          <section className="seo-card seo-contact-editor">
            <div className="seo-row"><label>Contact Section Heading<input className="seo-input" value={page.contactDetails?.heading || ''} onChange={(e) => setField('contactDetails', { ...page.contactDetails, heading: e.target.value })} /></label><label>Phone<input className="seo-input" value={page.contactDetails?.phone || ''} onChange={(e) => setField('contactDetails', { ...page.contactDetails, phone: e.target.value })} /></label></div>
            <label>Contact Introduction<textarea className="seo-textarea" value={page.contactDetails?.introduction || ''} onChange={(e) => setField('contactDetails', { ...page.contactDetails, introduction: e.target.value })} /></label>
            <div className="seo-row"><label>WhatsApp Link<input className="seo-input" value={page.contactDetails?.whatsappUrl || ''} onChange={(e) => setField('contactDetails', { ...page.contactDetails, whatsappUrl: e.target.value })} /></label><label>Email<input className="seo-input" value={page.contactDetails?.email || ''} onChange={(e) => setField('contactDetails', { ...page.contactDetails, email: e.target.value })} /></label></div>
            <div className="seo-row"><label>Website<input className="seo-input" value={page.contactDetails?.websiteUrl || ''} onChange={(e) => setField('contactDetails', { ...page.contactDetails, websiteUrl: e.target.value })} /></label><label>Office Address<input className="seo-input" value={page.contactDetails?.officeAddress || ''} onChange={(e) => setField('contactDetails', { ...page.contactDetails, officeAddress: e.target.value })} /></label></div>
            <div className="seo-row"><label>Primary Service Link Title<input className="seo-input" value={page.contactDetails?.primaryLinkTitle || ''} onChange={(e) => setField('contactDetails', { ...page.contactDetails, primaryLinkTitle: e.target.value })} /></label><label>Primary Service Link URL<input className="seo-input" value={page.contactDetails?.primaryLinkUrl || ''} onChange={(e) => setField('contactDetails', { ...page.contactDetails, primaryLinkUrl: e.target.value })} /></label></div>
            <div className="seo-row"><label>Secondary Service Link Title<input className="seo-input" value={page.contactDetails?.secondaryLinkTitle || ''} onChange={(e) => setField('contactDetails', { ...page.contactDetails, secondaryLinkTitle: e.target.value })} /></label><label>Secondary Service Link URL<input className="seo-input" value={page.contactDetails?.secondaryLinkUrl || ''} onChange={(e) => setField('contactDetails', { ...page.contactDetails, secondaryLinkUrl: e.target.value })} /></label></div>
            <div className="seo-row"><label>Budget Calculator URL<input className="seo-input" value={page.contactDetails?.calculatorUrl || ''} onChange={(e) => setField('contactDetails', { ...page.contactDetails, calculatorUrl: e.target.value })} /></label><label>Project Gallery URL<input className="seo-input" value={page.contactDetails?.galleryUrl || ''} onChange={(e) => setField('contactDetails', { ...page.contactDetails, galleryUrl: e.target.value })} /></label></div>
            <label>Free Quote Text<input className="seo-input" value={page.contactDetails?.freeQuoteText || ''} onChange={(e) => setField('contactDetails', { ...page.contactDetails, freeQuoteText: e.target.value })} /></label>
            <label>Contact Closing Paragraph<textarea className="seo-textarea" value={page.contactDetails?.closingParagraph || ''} onChange={(e) => setField('contactDetails', { ...page.contactDetails, closingParagraph: e.target.value })} /></label>
          </section>
          <hr className="cms-divider" />
          <div className="cms-section-heading action"><div><h2>Frequently Asked Questions (FAQs)</h2><p>FAQs are displayed on the page and included in FAQPage structured data.</p></div><button type="button" className="seo-btn" onClick={() => setField('faqs', [...page.faqs, emptyFaq()])}>+ Add FAQ</button></div>
          {page.faqs.map((faq, index) => (
            <section className="cms-faq seo-page-faq" key={faq.id}>
              <header><span>Q#{index + 1}</span><strong>{faq.question || 'New question'}</strong><div><button type="button" className="danger" title="Delete FAQ" aria-label="Delete FAQ" onClick={() => setField('faqs', page.faqs.filter((item) => item.id !== faq.id))}><Trash2 aria-hidden="true" /></button></div></header>
              <label>Question<input className="seo-input" value={faq.question} onChange={(e) => setField('faqs', page.faqs.map((item) => item.id === faq.id ? { ...item, question: e.target.value } : item))} /></label>
              <label>Answer<ContentRichTextEditor html={faq.answerHtml} label={`FAQ ${index + 1} answer`} onChange={(answerHtml) => setField('faqs', page.faqs.map((item) => item.id === faq.id ? { ...item, answerHtml } : item))} /></label>
            </section>
          ))}
          {!page.faqs.length && <div className="cms-empty">No FAQs added yet. FAQs are optional while saving a draft.</div>}
        </>}

        {tab === 3 && <>
          <div className="seo-card seo-default-sections">
            <h3>Default page sections</h3>
            <p className="seo-muted">Choose which global MTBoss blocks are shown on this landing page.</p>
            <div className="seo-default-checks">
              {[['showQuickHomeServices', 'Quick Home Services'], ['showConstructionServices', 'Construction Services'], ['showFreePlanningTool', 'Free Planning Tool / Budget Calculator'],].map(([field, label]) => (
                <label key={field} className="seo-check-pill">
                  <input type="checkbox" checked={page[field] !== false} onChange={(e) => setField(field, e.target.checked)} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="seo-toolbar seo-compact-toolbar">
            <div>
              <h3>Related MTBoss Services</h3>
              <p className="seo-muted">Select construction services, quick home services, or add custom MTBoss service links.</p>
            </div>
            <div className="seo-toolbar-right">
              <input className="seo-input" placeholder="Search services…" value={serviceSearch} onChange={(e) => setServiceSearch(e.target.value)} />
              <button type="button" className="seo-btn secondary seo-nowrap" onClick={() => setShowManualServiceForm((v) => !v)}>
                <Plus aria-hidden="true" />{showManualServiceForm ? 'Hide Manual Form' : 'Add Manual Service'}
              </button>
            </div>
          </div>

          <div className="seo-city-filter-bar" aria-label="Filter by service type">
            {[
              ['all', `All Services (${filteredPrimaryServices.length + filteredQuickServices.length})`],
              ['primary', `Construction Services (${filteredPrimaryServices.length})`],
              ['quick', `Quick Home Services (${filteredQuickServices.length})`],
            ].map(([kind, label]) => (
              <button
                key={kind}
                type="button"
                className={`seo-city-chip ${serviceKindFilter === kind ? 'on' : ''}`}
                onClick={() => setServiceKindFilter(kind)}
              >
                {label}
              </button>
            ))}
          </div>

          {showManualServiceForm && (
            <div className="seo-card seo-manual-box">
              <div className="seo-manual-head">
                <strong>Add Manual Service</strong>
                <span className="seo-muted">Base URL: <code>https://www.mtboss.in/</code></span>
              </div>
              <div className="seo-manual-service-form">
                <input
                  className="seo-input"
                  placeholder="Service title (e.g. Home Construction in Moradabad)"
                  value={manualServiceTitle}
                  onChange={(e) => setManualServiceTitle(e.target.value)}
                />
                <div className="seo-url-prefix-wrap">
                  <span className="seo-url-prefix">https://www.mtboss.in/</span>
                  <input
                    className="seo-input seo-url-prefix-input"
                    placeholder="construction-services"
                    value={manualServicePath}
                    onChange={(e) => setManualServicePath(e.target.value)}
                  />
                </div>
                <input
                  className="seo-input"
                  placeholder="Short description (optional)"
                  value={manualServiceDesc}
                  onChange={(e) => setManualServiceDesc(e.target.value)}
                />
                <button type="button" className="seo-btn seo-nowrap" onClick={addManualService}><Plus aria-hidden="true" />Add Service</button>
              </div>
            </div>
          )}

          {page.relatedServiceIds.length > 0 && (
            <div className="seo-card seo-compact-list-card">
              <div className="seo-compact-list-head">
                <strong>Selected Construction Services ({page.relatedServiceIds.length})</strong>
              </div>
              <div className="seo-city-filter-bar" style={{ margin: 0 }}>
                {page.relatedServiceIds.map((svcId) => {
                  const matched = (services || []).find((s) => Number(s.id) === Number(svcId));
                  return (
                    <button
                      key={`sel-pri-${svcId}`}
                      type="button"
                      className="seo-city-chip on"
                      title="Click to remove"
                      onClick={() => setField('relatedServiceIds', page.relatedServiceIds.filter((id) => id !== svcId))}
                    >
                      {matched?.label || matched?.title || `Service #${svcId}`} ×
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {manualServices.length > 0 && (
            <div className="seo-card seo-compact-list-card">
              <div className="seo-compact-list-head">
                <strong>Selected Custom &amp; Quick/City Services ({manualServices.length})</strong>
                <button type="button" className="seo-btn secondary seo-btn-sm" onClick={() => setShowManualServiceForm(true)}><Plus aria-hidden="true" />Add Another</button>
              </div>
              <div className="seo-compact-list">
                {manualServices.map((svc, idx) => (
                  <div key={svc.id || idx} className="seo-compact-row seo-manual-service-row">
                    <input
                      className="seo-input"
                      aria-label={`Manual service ${idx + 1} title`}
                      placeholder="Service title"
                      value={svc.title || ''}
                      onChange={(e) => setField('manualServices', manualServices.map((item, i) => i === idx ? { ...item, title: e.target.value } : item))}
                    />
                    <div className="seo-url-prefix-wrap">
                      <span className="seo-url-prefix">https://www.mtboss.in/</span>
                      <input
                        className="seo-input seo-url-prefix-input"
                        aria-label={`Manual service ${idx + 1} URL`}
                        placeholder="service-path"
                        value={String(svc.href || '').replace(/^https?:\/\/(?:www\.)?mtboss\.in\//i, '')}
                        onChange={(e) => {
                          const v = e.target.value;
                          const href = /^https?:\/\//i.test(v) ? v : `https://www.mtboss.in/${v.replace(/^\/+/, '')}`;
                          setField('manualServices', manualServices.map((item, i) => i === idx ? { ...item, href } : item));
                        }}
                      />
                    </div>
                    <input
                      className="seo-input"
                      aria-label={`Manual service ${idx + 1} description`}
                      placeholder="Description (optional)"
                      value={svc.description || ''}
                      onChange={(e) => setField('manualServices', manualServices.map((item, i) => i === idx ? { ...item, description: e.target.value } : item))}
                    />
                    <button
                      type="button"
                      className="seo-icon-danger"
                      title="Remove service"
                      aria-label={`Remove ${svc.title || 'manual service'}`}
                      onClick={() => setField('manualServices', manualServices.filter((_, i) => i !== idx))}
                    >
                      <Trash2 aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {filteredPrimaryServices.length > 0 && (
            <div className="seo-service-group">
              <div className="seo-service-group-title">Construction &amp; Primary Services ({filteredPrimaryServices.length})</div>
              <div className="cms-select-grid compact">
                {filteredPrimaryServices.map((service) => {
                  const numericId = Number(service.id);
                  const isNumeric = Number.isInteger(numericId) && numericId > 0;
                  const checked = isNumeric
                    ? page.relatedServiceIds.includes(numericId)
                    : manualServices.some((m) => m.href === service.href);
                  return (
                    <label key={`pri-${service.id}`} className={`cms-select-card ${checked ? 'on' : ''}`}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          if (isNumeric) {
                            setField('relatedServiceIds', checked ? page.relatedServiceIds.filter((item) => item !== numericId) : [...page.relatedServiceIds, numericId]);
                          } else {
                            toggleManualServiceCard(service);
                          }
                        }}
                      />
                      <div className="cms-select-card-body">
                        <strong>{service.label || service.title}</strong>
                        <div className="seo-muted">{service.cities?.length ? service.cities.join(', ') : (service.slug || service.id)}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {filteredQuickServices.length > 0 && (
            <div className="seo-service-group">
              <div className="seo-service-group-title">Quick Home Services ({filteredQuickServices.length})</div>
              <div className="cms-select-grid compact">
                {filteredQuickServices.map((service) => {
                  const checked = manualServices.some((m) => m.href === service.href);
                  return (
                    <label key={`qs-${service.id}`} className={`cms-select-card ${checked ? 'on' : ''}`}>
                      <input type="checkbox" checked={checked} onChange={() => toggleManualServiceCard(service)} />
                      <div className="cms-select-card-body">
                        <strong>{service.label || service.title}</strong>
                        <div className="seo-muted">{service.cities?.length ? service.cities.join(', ') : `/quick/${service.slug || service.id}`}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {filteredPrimaryServices.length === 0 && filteredQuickServices.length === 0 && (
            <div className="cms-empty">No services matched your search. Try another keyword or add a manual service above.</div>
          )}
        </>}

        {tab === 4 && <>
          <div className="seo-toolbar seo-compact-toolbar">
            <div>
              <h3>Related Pages &amp; Internal Linking</h3>
              <p className="seo-muted">Select published SEO pages/blogs or add custom internal links.</p>
            </div>
            <div className="seo-toolbar-right">
              <input className="seo-input" placeholder="Search by title or slug…" value={linkSearch} onChange={(e) => setLinkSearch(e.target.value)} />
              <button type="button" className="seo-btn secondary seo-nowrap" onClick={() => setShowManualLinkForm((v) => !v)}>
                <Plus aria-hidden="true" />Add Manual Link
              </button>
            </div>
          </div>

          {showManualLinkForm && (
            <div className="seo-card seo-manual-box">
              <div className="seo-manual-link-form">
                <input className="seo-input" placeholder="Link title (e.g. Construction Budget Calculator)" value={manualLinkTitle} onChange={(e) => setManualLinkTitle(e.target.value)} />
                <input className="seo-input" placeholder="/path-or-url (e.g. /calculator)" value={manualLinkHref} onChange={(e) => setManualLinkHref(e.target.value)} />
                <button type="button" className="seo-btn seo-nowrap" onClick={addManualLink}><Plus aria-hidden="true" />Add</button>
              </div>
            </div>
          )}

          {page.relatedLinks.length > 0 && (
            <div className="seo-card seo-compact-list-card">
              <div className="seo-compact-list-head">
                <strong>Selected &amp; Custom Links ({page.relatedLinks.length})</strong>
              </div>
              <div className="seo-compact-list">
                {page.relatedLinks.map((link, idx) => (
                  <div key={link.id || `${link.href}-${idx}`} className="seo-compact-row">
                    <input
                      className="seo-input"
                      aria-label={`Link ${idx + 1} title`}
                      value={link.title || ''}
                      onChange={(e) => setField('relatedLinks', page.relatedLinks.map((item, i) => i === idx ? { ...item, title: e.target.value } : item))}
                    />
                    <input
                      className="seo-input"
                      aria-label={`Link ${idx + 1} URL`}
                      value={link.href || ''}
                      onChange={(e) => setField('relatedLinks', page.relatedLinks.map((item, i) => i === idx ? { ...item, href: e.target.value } : item))}
                    />
                    <button
                      type="button"
                      className="seo-icon-danger"
                      title="Remove link"
                      aria-label={`Remove ${link.title || link.href || 'link'}`}
                      onClick={() => setField('relatedLinks', page.relatedLinks.filter((_, i) => i !== idx))}
                    >
                      <Trash2 aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {serviceCities.length > 0 && (
            <div className="seo-city-filter-bar" aria-label="Filter links by city">
              <button type="button" className={`seo-city-chip ${selectedLinkCity === '' ? 'on' : ''}`} onClick={() => setSelectedLinkCity('')}>All Cities</button>
              {serviceCities.map((city) => (
                <button
                  key={city}
                  type="button"
                  className={`seo-city-chip ${selectedLinkCity === city ? 'on' : ''}`}
                  onClick={() => setSelectedLinkCity((prev) => prev === city ? '' : city)}
                >
                  {city}
                </button>
              ))}
            </div>
          )}

          <div className="seo-city-filter-bar" aria-label="Filter links by type">
            {[
              ['all', 'All Links'],
              ['page', `City & SEO Pages (${cityServicePages.filter((item) => String(item.id) !== String(currentId)).length})`],
              ['blog', `Blogs (${linkResults.filter((item) => item.type === 'blog').length})`],
            ].map(([kind, label]) => (
              <button
                key={kind}
                type="button"
                className={`seo-city-chip ${linkKindFilter === kind ? 'on' : ''}`}
                onClick={() => setLinkKindFilter(kind)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="cms-select-grid compact">
            {[...new Map([
              ...page.relatedLinks.filter((link) => ['page', 'blog'].includes(link.type)),
              ...cityServicePages
                .filter((item) => String(item.id) !== String(currentId))
                .map((item) => ({ type: 'page', id: item.id, title: item.label || item.title || item.slug, slug: item.slug, href: `/${item.slug}`, cities: item.cities || [] })),
              ...linkResults,
            ].map((link) => [link.href, link])).values()]
              .filter((item) => {
                if (linkKindFilter !== 'all' && item.type !== linkKindFilter) return false;
                const cityKey = selectedLinkCity.trim().toLowerCase();
                const hay = `${item.title || ''} ${item.href || ''} ${(item.cities || []).join(' ')}`.toLowerCase();
                if (cityKey) {
                  const hasCityTag = (item.cities || []).some((c) => String(c).toLowerCase() === cityKey);
                  if (!hasCityTag && !hay.includes(cityKey)) return false;
                }
                return !linkSearch.trim() || hay.includes(linkSearch.trim().toLowerCase());
              })
              .map((item) => {
                const selected = page.relatedLinks.some((link) => link.href === item.href);
                return (
                    <label key={`${item.type}-${item.id || item.href}`} className={`cms-select-card ${selected ? 'on' : ''}`}>
                      <input type="checkbox" checked={selected} onChange={() => setField('relatedLinks', selected ? page.relatedLinks.filter((link) => link.href !== item.href) : [...page.relatedLinks, { type: item.type || 'page', id: item.id ?? null, title: item.title, slug: item.slug || '', href: item.href }])} />
                      <div className="cms-select-card-body"><strong>{item.title}</strong><div className="seo-muted">{item.href}{item.cities?.length ? ` · ${item.cities.join(', ')}` : ''}</div></div>
                    </label>
                    );
              })}
                  </div>
        </>}

          {tab === 5 && <>
            <div className="seo-toolbar">
              <div>
                <h3>Upload Schema (JSON-LD)</h3>
                <p className={`seo-schema-status ${schemaStatus.state}`}>
                  <CheckCircle2 aria-hidden="true" />
                  <span>{schemaStatus.text}</span>
                </p>
              </div>
              <a className="seo-btn secondary" href="https://search.google.com/test/rich-results" target="_blank" rel="noreferrer">Test in Google Rich Results</a>
            </div>
            <div className="seo-import-actions">
              <button type="button" className="seo-btn secondary" onClick={() => {
                const generated = buildAutoSchema(normalizePage({ ...page, schemaJson: null }));
                setSchemaText(JSON.stringify(generated, null, 2));
                setMessage('Auto schema generated and ready.');
              }}><Sparkles aria-hidden="true" />Generate Auto Schema</button>
              <button type="button" className="seo-btn secondary" onClick={() => {
                if (!stripSchemaScriptTags(schemaText)) { setMessage('Schema is empty — auto schema will be used on publish.'); return; }
                const parsed = parseSchemaText(schemaText);
                if (parsed.error || !parsed.value) setMessage(`Invalid JSON: ${parsed.error}`);
                else setMessage('Schema JSON-LD is valid.');
              }}>Validate JSON</button>
              <button type="button" className="seo-btn secondary" onClick={() => {
                if (!stripSchemaScriptTags(schemaText)) { setMessage('Enter JSON-LD first or click Generate Auto Schema.'); return; }
                const parsed = parseSchemaText(schemaText);
                if (parsed.error || !parsed.value) setMessage(`Invalid JSON: ${parsed.error}`);
                else { setSchemaText(JSON.stringify(parsed.value, null, 2)); setMessage('Formatted.'); }
              }}>Format JSON</button>
              <button type="button" className="seo-btn danger" onClick={() => { setSchemaText(''); setMessage('Schema cleared.'); }}>Clear Schema</button>
            </div>
            <label>JSON-LD Code <span className="seo-muted">(Paste JSON-LD or &lt;script type=&quot;application/ld+json&quot;&gt; block)</span>
              <textarea className="seo-textarea" style={{ minHeight: 280, fontFamily: 'monospace' }} placeholder="Leave blank for automatic WebPage + BreadcrumbList + Organization + FAQPage schema, or click Generate Auto Schema above." value={schemaText} onChange={(e) => setSchemaText(e.target.value)} />
            </label>
          </>}
        </div>

        <div className="cms-wizard-footer seo-page-wizard-footer">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Link className="seo-btn secondary" href="/seo/pages">Cancel</Link>
            {currentId && <button type="button" className="seo-btn danger" disabled={saving || importBusy} onClick={deletePage}><Trash2 aria-hidden="true" />Delete</button>}
          </div>
          <div className="seo-import-actions">
            <button type="button" className="seo-btn secondary" disabled={tab === 0} onClick={() => setTab((value) => value - 1)}><ChevronLeft aria-hidden="true" />Previous</button>
            {tab < TABS.length - 1 ? (
              <button type="button" className="seo-btn" onClick={() => setTab((value) => value + 1)}>Next<ChevronRight aria-hidden="true" /></button>
            ) : (
              <button type="button" className="seo-btn" disabled={saving || importBusy} onClick={submit}><Send aria-hidden="true" />{saving ? 'Publishing…' : 'Publish'}</button>
            )}
          </div>
        </div>

      </div>
      );
}
