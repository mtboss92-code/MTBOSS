'use client';

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import SeoPageLivePreview from './SeoPageLivePreview';
import {
  emptyFaq, emptyPage, emptySection, normalizePage, readJson, schemaToText, slugify, toPayload, uid,
} from './seoPageShared';

const TABS = [
  'SEO & Metadata',
  'Hero Banner',
  'Content & FAQs',
  'Related Services',
  'Related Links',
  'Schema (JSON-LD)',
];

const DRAFT_KEY = (id) => `mtboss-seo-page-draft-${id || 'new'}`;

function readDraftFlag(key) {
  try { return Boolean(typeof window !== 'undefined' && localStorage.getItem(key)); } catch { return false; }
}

function subscribeDraft(_onStoreChange) {
  return () => {};
}

function CharCount({ value, max, softMin, softMax }) {
  const len = String(value || '').length;
  const warn = (softMin && len && len < softMin) || (softMax && len > softMax);
  return <span className={`seo-char ${warn ? 'warn' : ''}`}>{len}/{max}{!len ? ' (empty)' : ''}</span>;
}

export default function SeoPageWizard({ pageId = null, initialMapped = null }) {
  const router = useRouter();
  const draftStorageKey = DRAFT_KEY(pageId || 'new');
  const hasLocalDraft = useSyncExternalStore(subscribeDraft, () => readDraftFlag(draftStorageKey), () => false);
  const [tab, setTab] = useState(0);
  const [page, setPage] = useState(() => normalizePage(initialMapped || emptyPage()));
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);
  const [draftDismissed, setDraftDismissed] = useState(false);
  const [services, setServices] = useState([]);
  const [serviceSearch, setServiceSearch] = useState('');
  const [linkSearch, setLinkSearch] = useState('');
  const [linkResults, setLinkResults] = useState([]);
  const [canPublish, setCanPublish] = useState(false);
  const [schemaText, setSchemaText] = useState(() => {
    const n = normalizePage(initialMapped || emptyPage());
    return schemaToText(n.schemaJson || n.schema);
  });
  const currentId = pageId || page.id || null;
  const draftBanner = hasLocalDraft && !draftDismissed && !initialMapped;

  const setField = (key, value) => setPage((prev) => ({ ...prev, [key]: value }));
  const setHero = (key, value) => setPage((prev) => ({ ...prev, hero: { ...prev.hero, [key]: value } }));

  useEffect(() => {
    fetch('/api/seo/auth/session').then((r) => r.json()).then((d) => {
      setCanPublish(Boolean(d.user?.permissions?.includes('seo.publish')));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (initialMapped || !pageId) return undefined;
    let cancelled = false;
    (async () => {
      const response = await fetch(`/api/seo/pages/${pageId}`);
      const json = await readJson(response);
      if (cancelled) return;
      if (response.ok) {
        const loaded = normalizePage(json.data);
        setPage(loaded);
        setSchemaText(schemaToText(loaded.schemaJson || loaded.schema));
      } else setMessage(json.error || 'Could not load the page.');
    })();
    return () => { cancelled = true; };
  }, [pageId, initialMapped]);

  useEffect(() => {
    const timer = setTimeout(() => {
      try { localStorage.setItem(DRAFT_KEY(currentId || 'new'), JSON.stringify(page)); } catch { /* ignore */ }
    }, 500);
    return () => clearTimeout(timer);
  }, [page, currentId]);

  useEffect(() => {
    if (tab !== 3) return;
    fetch('/api/seo/entities?type=SERVICE').then((r) => r.json()).then((d) => setServices(d.data || [])).catch(() => setServices([]));
  }, [tab]);

  useEffect(() => {
    if (tab !== 4 || !linkSearch.trim()) return;
    const timer = setTimeout(async () => {
      const [pagesRes, blogsRes] = await Promise.all([
        fetch(`/api/seo/pages?search=${encodeURIComponent(linkSearch)}&status=PUBLISHED&limit=20`),
        fetch(`/api/seo/blogs?search=${encodeURIComponent(linkSearch)}`),
      ]);
      const pagesJson = await readJson(pagesRes);
      const blogsJson = await readJson(blogsRes);
      const pages = (pagesJson.data || pagesJson.rows || []).map((item) => ({ type: 'page', id: item.id, title: item.title, slug: item.slug, href: `/landing/${item.slug}` }));
      const blogs = (blogsJson.data || []).map((item) => ({ type: 'blog', id: item.id, title: item.title, slug: item.slug, href: `/blog/${item.slug}` }));
      setLinkResults([...pages, ...blogs].filter((item) => String(item.id) !== String(currentId)));
    }, 250);
    return () => clearTimeout(timer);
  }, [linkSearch, tab, currentId]);

  const restoreDraft = () => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY(currentId || 'new'));
      if (!raw) return;
      const loaded = normalizePage(JSON.parse(raw));
      setPage(loaded);
      setSchemaText(schemaToText(loaded.schemaJson || loaded.schema));
      setDraftDismissed(true);
      setMessage('Draft restored.');
    } catch { setMessage('Could not restore the draft.'); }
  };

  const discardDraft = () => {
    localStorage.removeItem(DRAFT_KEY(currentId || 'new'));
    setDraftDismissed(true);
    setMessage('Local draft discarded.');
  };

  async function saveDraft() {
    setSaving(true); setMessage('');
    const payload = toPayload({ ...page, schemaJson: schemaText, schema: schemaText });
    if (!payload.slug && payload.title) payload.slug = slugify(payload.title);
    const response = await fetch(currentId ? `/api/seo/pages/${currentId}` : '/api/seo/pages', {
      method: currentId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await readJson(response);
    setSaving(false);
    if (!response.ok) return setMessage((json.errors || [json.error || 'Could not save.']).join(' '));
    if (!currentId && json.data?.id) {
      localStorage.removeItem(DRAFT_KEY('new'));
      router.replace(`/seo/pages/${json.data.id}`);
    }
    setPage((prev) => ({ ...prev, id: json.data?.id || prev.id, status: json.data?.status || 'DRAFT', slug: json.data?.slug || prev.slug }));
    setMessage('Draft saved.');
    return json.data;
  }

  async function submit() {
    const saved = await saveDraft();
    const id = saved?.id || currentId;
    if (!id) return setMessage('Save the draft before submitting.');
    setSaving(true);
    const response = await fetch(`/api/seo/pages/${id}/submit`, { method: 'POST' });
    const json = await readJson(response);
    setSaving(false);
    setMessage(response.ok ? 'Submitted for approval.' : (json.errors || [json.error || 'Could not submit.']).join(' '));
    if (response.ok) setPage((prev) => ({ ...prev, status: 'PENDING_APPROVAL' }));
  }

  const filteredServices = useMemo(() => {
    const term = serviceSearch.trim().toLowerCase();
    return (services || []).filter((item) => !term || `${item.label || item.title || ''} ${item.slug || ''}`.toLowerCase().includes(term));
  }, [services, serviceSearch]);

  const pathPreview = `/landing/${page.slug || '[slug]'}`;

  return (
    <div className="cms-wizard">
      <div className="seo-toolbar">
        <div>
          <Link className="seo-btn secondary" href="/seo/pages">Back</Link>
          <h1 style={{ margin: '10px 0 4px' }}>{currentId ? 'Edit SEO Page' : 'Add New SEO Page'}</h1>
          <p className="seo-muted">Path: <code>{pathPreview}</code>{draftBanner && <button type="button" className="cms-chip" onClick={restoreDraft}>Draft Restored?</button>} <button type="button" className="cms-link-danger" onClick={discardDraft}>Discard Draft</button></p>
        </div>
        <div className="seo-import-actions">
          <span className={`cms-status ${String(page.status || 'DRAFT').toLowerCase()}`}>{page.status || 'DRAFT'}</span>
          <button type="button" className="seo-btn secondary" onClick={() => setPreview(true)}>Preview</button>
          <button type="button" className="seo-btn secondary" disabled={saving} onClick={saveDraft}>Save Draft</button>
          <button type="button" className="seo-btn" disabled={saving} onClick={submit}>Submit for Approval</button>
        </div>
      </div>
      {message && <div className={`seo-alert ${/saved|Submitted|restored/i.test(message) ? 'seo-success' : ''}`}>{message}</div>}
      {draftBanner && <div className="seo-alert seo-success">A local draft is available. <button type="button" className="seo-btn secondary" onClick={restoreDraft}>Restore draft</button></div>}

      <div className="cms-wizard-tabs">
        {TABS.map((label, index) => (
          <button key={label} type="button" className={tab === index ? 'on' : ''} onClick={() => setTab(index)}>{index + 1}. {label}</button>
        ))}
      </div>

      <div className="seo-card seo-form">
        {tab === 0 && <>
          <label>Page Title<input className="seo-input" value={page.title} onChange={(e) => { setField('title', e.target.value); if (!page.slug) setField('slug', slugify(e.target.value)); }} /></label>
          <label>URL Slug * <span className="seo-muted">/{page.slug || 'slug'}</span><input className="seo-input" value={page.slug} onChange={(e) => setField('slug', slugify(e.target.value))} /></label>
          <label>Short Description<textarea className="seo-textarea" value={page.shortDescription} onChange={(e) => setField('shortDescription', e.target.value)} /></label>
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
          <div className="seo-row">
            <label className="seo-check"><input type="checkbox" checked={page.sitemapInclude !== false} onChange={(e) => setField('sitemapInclude', e.target.checked)} /> Include in sitemap</label>
            <label>Sitemap Priority<input className="seo-input" type="number" min="0" max="1" step="0.1" value={page.sitemapPriority} onChange={(e) => setField('sitemapPriority', e.target.value)} /></label>
          </div>
        </>}

        {tab === 1 && <>
          <label>Hero Badge / Pill Text<input className="seo-input" value={page.hero.badge} onChange={(e) => setHero('badge', e.target.value)} /></label>
          <label>H1 Page Title<input className="seo-input" value={page.hero.h1} onChange={(e) => setHero('h1', e.target.value)} /></label>
          <label>Hero Subtitle<textarea className="seo-textarea" value={page.hero.subtitle} onChange={(e) => setHero('subtitle', e.target.value)} /></label>
          <label>Hero Description<textarea className="seo-textarea" value={page.hero.description} onChange={(e) => setHero('description', e.target.value)} /></label>
          <div className="seo-row">
            <label>Hero Image URL<input className="seo-input" value={page.hero.imageUrl} onChange={(e) => setHero('imageUrl', e.target.value)} /></label>
            <label>Hero Image Alt<input className="seo-input" value={page.hero.imageAlt} onChange={(e) => setHero('imageAlt', e.target.value)} /></label>
          </div>
          <div className="seo-row">
            <label>Primary Button Text<input className="seo-input" value={page.hero.primaryCtaText} onChange={(e) => setHero('primaryCtaText', e.target.value)} /></label>
            <label>Primary Button Link<input className="seo-input" value={page.hero.primaryCtaHref} onChange={(e) => setHero('primaryCtaHref', e.target.value)} /></label>
          </div>
          <div className="seo-row">
            <label>Secondary Button Text<input className="seo-input" value={page.hero.secondaryCtaText} onChange={(e) => setHero('secondaryCtaText', e.target.value)} /></label>
            <label>Secondary Button Link<input className="seo-input" value={page.hero.secondaryCtaHref} onChange={(e) => setHero('secondaryCtaHref', e.target.value)} /></label>
          </div>
          <label>Phone / WhatsApp<input className="seo-input" value={page.hero.phone} onChange={(e) => setHero('phone', e.target.value)} /></label>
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
          <div className="seo-toolbar"><h3>Content Sections</h3><button type="button" className="seo-btn" onClick={() => setField('contentSections', [...page.contentSections, emptySection()])}>+ Add Content Section</button></div>
          {page.contentSections.map((section, index) => (
            <div className="cms-section-card" key={section.id}>
              <div className="seo-toolbar">
                <strong>#{index + 1} {section.heading || 'New Section'}</strong>
                <div className="seo-import-actions">
                  <button type="button" className="seo-btn secondary" disabled={index === 0} onClick={() => {
                    const next = [...page.contentSections];
                    [next[index - 1], next[index]] = [next[index], next[index - 1]];
                    setField('contentSections', next);
                  }}>Move Up</button>
                  <button type="button" className="seo-btn secondary" disabled={index === page.contentSections.length - 1} onClick={() => {
                    const next = [...page.contentSections];
                    [next[index + 1], next[index]] = [next[index], next[index + 1]];
                    setField('contentSections', next);
                  }}>Move Down</button>
                  <button type="button" className="seo-btn danger" onClick={() => setField('contentSections', page.contentSections.filter((item) => item.id !== section.id))}>Delete</button>
                </div>
              </div>
              <div className="seo-row">
                <label>Section Heading<input className="seo-input" value={section.heading} onChange={(e) => setField('contentSections', page.contentSections.map((item) => item.id === section.id ? { ...item, heading: e.target.value, anchorId: slugify(e.target.value) } : item))} /></label>
                <label>Tag<select className="seo-select" value={section.headingLevel} onChange={(e) => setField('contentSections', page.contentSections.map((item) => item.id === section.id ? { ...item, headingLevel: e.target.value } : item))}><option>H2</option><option>H3</option><option>H4</option></select></label>
              </div>
              <label>Body HTML / Content<textarea className="seo-textarea" style={{ minHeight: 160 }} value={section.html} onChange={(e) => setField('contentSections', page.contentSections.map((item) => item.id === section.id ? { ...item, html: e.target.value } : item))} /></label>
            </div>
          ))}
          <div className="seo-toolbar" style={{ marginTop: 24 }}><h3>FAQs</h3><button type="button" className="seo-btn" onClick={() => setField('faqs', [...page.faqs, emptyFaq()])}>+ Add FAQ</button></div>
          {page.faqs.map((faq, index) => (
            <div className="cms-section-card" key={faq.id}>
              <div className="seo-toolbar"><strong>Q#{index + 1}</strong><button type="button" className="seo-btn danger" onClick={() => setField('faqs', page.faqs.filter((item) => item.id !== faq.id))}>Delete</button></div>
              <label>Question<input className="seo-input" value={faq.question} onChange={(e) => setField('faqs', page.faqs.map((item) => item.id === faq.id ? { ...item, question: e.target.value } : item))} /></label>
              <label>Answer HTML<textarea className="seo-textarea" value={faq.answerHtml} onChange={(e) => setField('faqs', page.faqs.map((item) => item.id === faq.id ? { ...item, answerHtml: e.target.value } : item))} /></label>
            </div>
          ))}
        </>}

        {tab === 3 && <>
          <div className="seo-toolbar"><div><h3>Related MT BOSS Services</h3><p className="seo-muted">Select published services to feature on this landing page.</p></div><input className="seo-input" style={{ maxWidth: 280 }} placeholder="Search services…" value={serviceSearch} onChange={(e) => setServiceSearch(e.target.value)} /></div>
          <div className="cms-select-grid">
            {filteredServices.map((service) => {
              const id = Number(service.id);
              const checked = page.relatedServiceIds.includes(id);
              return (
                <label key={service.id} className={`cms-select-card ${checked ? 'on' : ''}`}>
                  <input type="checkbox" checked={checked} onChange={() => setField('relatedServiceIds', checked ? page.relatedServiceIds.filter((item) => item !== id) : [...page.relatedServiceIds, id])} />
                  <div>
                    <strong>{service.label || service.title}</strong>
                    <div className="seo-muted">{service.slug || service.id}</div>
                  </div>
                </label>
              );
            })}
          </div>
        </>}

        {tab === 4 && <>
          <div className="seo-toolbar"><div><h3>Related Pages & Internal Linking</h3><p className="seo-muted">Search published SEO pages and blogs.</p></div><input className="seo-input" style={{ maxWidth: 320 }} placeholder="Search by title or slug…" value={linkSearch} onChange={(e) => setLinkSearch(e.target.value)} /></div>
          <div className="cms-select-grid">
            {linkResults.map((item) => {
              const selected = page.relatedLinks.some((link) => link.href === item.href);
              return (
                <label key={`${item.type}-${item.id}`} className={`cms-select-card ${selected ? 'on' : ''}`}>
                  <input type="checkbox" checked={selected} onChange={() => setField('relatedLinks', selected ? page.relatedLinks.filter((link) => link.href !== item.href) : [...page.relatedLinks, item])} />
                  <div><strong>{item.title}</strong><div className="seo-muted">{item.href}</div></div>
                </label>
              );
            })}
          </div>
          <div className="seo-row">
            <input className="seo-input" placeholder="Manual title" id="manual-title" />
            <input className="seo-input" placeholder="/path-or-url" id="manual-href" />
            <button type="button" className="seo-btn secondary" onClick={() => {
              const title = document.getElementById('manual-title')?.value || '';
              const href = document.getElementById('manual-href')?.value || '';
              if (!title || !href) return;
              setField('relatedLinks', [...page.relatedLinks, { type: 'manual', title, href, id: uid('link') }]);
            }}>Add Manual Link</button>
          </div>
        </>}

        {tab === 5 && <>
          <div className="seo-toolbar">
            <h3>Upload Schema</h3>
            <a className="seo-btn secondary" href="https://search.google.com/test/rich-results" target="_blank" rel="noreferrer">Test in Google Rich Results</a>
          </div>
          <div className="seo-import-actions">
            <button type="button" className="seo-btn secondary" onClick={() => {
              try { JSON.parse(schemaText || '{}'); setMessage('JSON is valid.'); }
              catch (error) { setMessage(`Invalid JSON: ${error.message}`); }
            }}>Validate JSON</button>
            <button type="button" className="seo-btn secondary" onClick={() => {
              try { setSchemaText(JSON.stringify(JSON.parse(schemaText || '{}'), null, 2)); setMessage('Formatted.'); }
              catch (error) { setMessage(`Invalid JSON: ${error.message}`); }
            }}>Format JSON</button>
            <button type="button" className="seo-btn danger" onClick={() => { setSchemaText(''); setMessage('Schema cleared.'); }}>Clear Schema</button>
          </div>
          <label>JSON-LD Code<textarea className="seo-textarea" style={{ minHeight: 280, fontFamily: 'monospace' }} value={schemaText} onChange={(e) => setSchemaText(e.target.value)} /></label>
        </>}
      </div>

      <div className="cms-wizard-footer">
        <Link className="seo-btn secondary" href="/seo/pages">Cancel</Link>
        <div className="seo-import-actions">
          <button type="button" className="seo-btn secondary" disabled={tab === 0} onClick={() => setTab((value) => value - 1)}>Previous</button>
          {tab < TABS.length - 1 ? (
            <button type="button" className="seo-btn" onClick={() => setTab((value) => value + 1)}>Next →</button>
          ) : (
            <button type="button" className="seo-btn" disabled={saving} onClick={canPublish ? submit : saveDraft}>{canPublish ? 'Submit / Publish Path' : 'Save Draft'}</button>
          )}
        </div>
      </div>

      {preview && <SeoPageLivePreview page={normalizePage({ ...page, schemaJson: schemaText })} onClose={() => setPreview(false)} />}
    </div>
  );
}
