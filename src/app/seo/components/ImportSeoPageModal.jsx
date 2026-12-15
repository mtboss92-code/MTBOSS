'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import SeoPageLivePreview from './SeoPageLivePreview';
import { normalizePage, readJson, slugify, toPayload } from './seoPageShared';

const MAX = 10 * 1024 * 1024;
const REVIEW_TABS = ['SEO & Metadata', 'Hero Banner', 'Sections', 'Contact Details', 'FAQs', 'Unmapped'];

function sizeLabel(file, source, text) {
  if (file) return `${String(source || file.name.split('.').pop()).toUpperCase()} • ${(file.size / 1024).toFixed(1)} KB`;
  return `PASTE • ${new Blob([text || '']).size.toLocaleString()} bytes`;
}

function CharCount({ value, max }) {
  return <span className="import-char-count">{String(value || '').length}/{max} chars</span>;
}

async function uploadSeoImage(file) {
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  if (!cloud || !preset) throw new Error('Image upload is not configured. Paste an image URL instead.');
  const body = new FormData(); body.append('file', file); body.append('upload_preset', preset);
  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: 'POST', body });
  const data = await response.json();
  if (!response.ok || !data.secure_url) throw new Error(data.error?.message || 'Image upload failed.');
  return data.secure_url;
}

export default function ImportSeoPageModal({ onClose, onOpenEditor, onSaved }) {
  const [tab, setTab] = useState('upload');
  const [reviewTab, setReviewTab] = useState(0);
  const [file, setFile] = useState(null);
  const [text, setText] = useState('');
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [mapped, setMapped] = useState(null);
  const [preview, setPreview] = useState(false);
  const inputRef = useRef(null);

  function resetReview() {
    setResult(null); setMapped(null); setReviewTab(0); setError(''); setPreview(false);
  }

  function pick(selected) {
    setError('');
    if (!selected) return;
    if (selected.size > MAX) { setError('File is larger than 10MB.'); return; }
    if (!/\.(docx|txt|md)$/i.test(selected.name)) { setError('Only .docx or .txt files are supported.'); return; }
    setFile(selected); resetReview();
  }

  async function extract() {
    setError(''); resetReview();
    if (tab === 'upload' && !file) return setError('Choose a file first.');
    if (tab === 'paste' && !text.trim()) return setError('Paste some content first.');
    setBusy(true);
    try {
      let response;
      if (tab === 'upload') {
        const body = new FormData(); body.append('file', file);
        response = await fetch('/api/seo/pages/parse-content', { method: 'POST', body });
      } else response = await fetch('/api/seo/pages/parse-content', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) });
      const json = await readJson(response);
      if (!response.ok || json.success === false) {
        setError((json.errors && json.errors.join(' ')) || json.error || 'Could not extract content.');
        if (json.data) { setResult(json); setMapped(normalizePage(json.data)); }
      } else { setResult(json); setMapped(normalizePage(json.data)); }
    } catch { setError('Could not reach the server.'); }
    finally { setBusy(false); }
  }

  const setField = (key, value) => setMapped((current) => ({ ...current, [key]: value }));
  const setHero = (key, value) => setMapped((current) => ({ ...current, hero: { ...current.hero, [key]: value } }));

  async function saveDraft() {
    if (!mapped) return;
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/seo/pages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(toPayload({ ...mapped, status: 'DRAFT' })) });
      const json = await readJson(response);
      if (!response.ok || json.success === false) return setError((json.errors && json.errors.join(' ')) || json.error || 'Could not save the draft.');
      onSaved?.(json.data);
    } catch { setError('Could not reach the server.'); }
    finally { setBusy(false); }
  }

  const errors = result?.errors || [];
  const warnings = result?.warnings || [];
  const unmapped = result?.unmappedContent || result?.review?.unmappedContent || [];
  const sections = mapped?.contentSections?.filter((item) => item.heading || item.html) || [];
  const faqs = mapped?.faqs || [];
  const documentName = file?.name || 'Pasted SEO page content';

  if (preview && mapped) return <SeoPageLivePreview page={mapped} onClose={() => setPreview(false)} />;

  return <div className="cms-modal-bg import-review-backdrop" role="dialog" aria-modal="true" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onClose?.(); }}>
    <div className={`cms-modal seo-document-import ${mapped ? 'reviewing' : ''}`}>
      <header className="document-import-header">
        <div className="document-import-icon">⇧</div>
        <div><h2>Import SEO Page Document</h2><p>Upload DOCX/TXT or paste content to map it to the MTBoss SEO page template.</p></div>
        <button type="button" className="cms-modal-close" onClick={onClose} disabled={busy}>×</button>
      </header>

      {!mapped ? <div className="document-upload-body">
        <div className="cms-import-tabs">
          <button type="button" className={tab === 'upload' ? 'on' : ''} onClick={() => { setTab('upload'); resetReview(); }}>⇧ Upload Word / Text File</button>
          <button type="button" className={tab === 'paste' ? 'on' : ''} onClick={() => { setTab('paste'); resetReview(); }}>▤ Paste Raw Text / Template</button>
        </div>
        {tab === 'upload' ? <>
          <div className={`cms-import-drop ${over ? 'selected' : ''} ${file ? 'selected' : ''}`} onClick={() => inputRef.current?.click()} onDragOver={(event) => { event.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(event) => { event.preventDefault(); setOver(false); pick(event.dataTransfer.files?.[0]); }}>
            <span className="cms-cloud">⇧</span><strong>{file ? file.name : 'Drag & drop your SEO document here, or browse files'}</strong><small>{file ? `${(file.size / 1024).toFixed(1)} KB` : 'Supported Formats: .docx, .txt (Max: 10 MB)'}</small>
          </div>
          <input ref={inputRef} type="file" hidden accept=".docx,.txt,.md" onChange={(event) => pick(event.target.files?.[0])} />
        </> : <textarea className="seo-textarea document-paste-area" value={text} onChange={(event) => setText(event.target.value)} placeholder={'Page Title: Terrace Waterproofing in Moradabad\nURL Slug: terrace-waterproofing-moradabad\nSEO Title: ...\n\nSection Heading: Why waterproof your terrace\nSection Content: ...'} />}
        <div className="cms-import-samples"><span>Need a reference document format?</span><span><Link href="/api/seo/pages/template?format=docx">↓ Template .DOCX</Link> <Link href="/api/seo/pages/template?format=sample-txt">↓ Sample .TXT</Link></span></div>
        {error && <div className="seo-alert">{error}</div>}
      </div> : <div className="document-review-body">
        <div className="document-review-summary">
          <div><span>Document Name</span><strong>{documentName}</strong></div>
          <div><span>Format / Size</span><strong>{sizeLabel(file, result?.source, text)}</strong></div>
          <div><span>Mapped Sections</span><strong>{sections.length} Sections Mapped</strong></div>
          <div><span>FAQs Extracted</span><strong>{faqs.length} Q&amp;A Pairs</strong></div>
        </div>

        {!errors.length ? <div className="document-validation success">ⓘ All essential template validation passed <small>Ready to preview, save as draft, or continue editing.</small></div> : <div className="document-validation error">Missing required fields <small>{errors.join(' ')}</small></div>}
        {warnings.length > 0 && <div className="document-recommendations"><strong>⚠ Recommended Improvements:</strong><ul>{warnings.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul></div>}
        {error && <div className="seo-alert">{error}</div>}

        <nav className="document-review-tabs">{REVIEW_TABS.map((label, index) => <button type="button" key={label} className={reviewTab === index ? 'on' : ''} onClick={() => setReviewTab(index)}>{label}{index === 2 ? ` (${sections.length})` : index === 4 ? ` (${faqs.length})` : index === 5 ? ` (${unmapped.length})` : ''}</button>)}</nav>

        <div className="document-review-form seo-form">
          {reviewTab === 0 && <>
            <label>Target URL Slug * <span className="import-path">/landing/{mapped.slug || '[slug]'}</span><input className="seo-input" value={mapped.slug || ''} onChange={(event) => setField('slug', slugify(event.target.value))} /></label>
            <label>Meta Title <CharCount value={mapped.metaTitle} max={60} /><input className="seo-input" value={mapped.metaTitle || ''} onChange={(event) => setField('metaTitle', event.target.value)} /></label>
            <label>Meta Description <CharCount value={mapped.metaDescription} max={160} /><textarea className="seo-textarea" value={mapped.metaDescription || ''} onChange={(event) => setField('metaDescription', event.target.value)} /></label>
            <div className="seo-row"><label>Primary Keyword<input className="seo-input" value={mapped.focusKeyword || ''} onChange={(event) => setField('focusKeyword', event.target.value)} /></label><label>Secondary Keywords<input className="seo-input" value={mapped.secondaryKeywords || ''} onChange={(event) => setField('secondaryKeywords', event.target.value)} /></label></div>
            <label>Canonical URL<input className="seo-input" value={mapped.canonicalUrl || ''} onChange={(event) => setField('canonicalUrl', event.target.value)} /></label>
          </>}
          {reviewTab === 1 && <>
            <label>Page Title<input className="seo-input" value={mapped.title || ''} onChange={(event) => setField('title', event.target.value)} /></label>
            <div className="seo-row"><label>Hero Badge<input className="seo-input" value={mapped.hero.badge || ''} onChange={(event) => setHero('badge', event.target.value)} /></label><label>Hero H1<input className="seo-input" value={mapped.hero.h1 || ''} onChange={(event) => setHero('h1', event.target.value)} /></label></div>
            <label>Hero Subtitle<textarea className="seo-textarea" value={mapped.hero.subtitle || ''} onChange={(event) => setHero('subtitle', event.target.value)} /></label>
            <label>Hero Description<textarea className="seo-textarea" value={mapped.hero.description || ''} onChange={(event) => setHero('description', event.target.value)} /></label>
            <div className="seo-row"><label>Hero Image URL<input className="seo-input" value={mapped.hero.imageUrl || ''} onChange={(event) => setHero('imageUrl', event.target.value)} /></label><label>Image Alt Text<input className="seo-input" value={mapped.hero.imageAlt || ''} onChange={(event) => setHero('imageAlt', event.target.value)} /></label></div>
            <div className="seo-row"><label>Upload Hero Image<input className="seo-input" type="file" accept="image/*" onChange={async (event) => { const image = event.target.files?.[0]; if (!image) return; try { setHero('imageUrl', await uploadSeoImage(image)); } catch (uploadError) { setError(uploadError.message); } finally { event.target.value = ''; } }} /></label><label>Hero Background Color<div className="seo-color-field"><input type="color" value={mapped.hero.backgroundColor || '#0b1629'} onChange={(event) => setHero('backgroundColor', event.target.value)} /><input className="seo-input" value={mapped.hero.backgroundColor || '#0b1629'} onChange={(event) => setHero('backgroundColor', event.target.value)} /></div></label></div>
          </>}
          {reviewTab === 2 && <div className="document-section-list">{mapped.contentSections.map((section, index) => <section key={section.id || index}><div className="document-section-title"><b>#{index + 1}</b><strong>{section.heading || 'Untitled Section'}</strong></div><div className="seo-row"><label>Section Heading<input className="seo-input" value={section.heading || ''} onChange={(event) => setField('contentSections', mapped.contentSections.map((item, itemIndex) => itemIndex === index ? { ...item, heading: event.target.value, anchorId: slugify(event.target.value) } : item))} /></label><label>Heading Level<select className="seo-select" value={section.headingLevel || 2} onChange={(event) => setField('contentSections', mapped.contentSections.map((item, itemIndex) => itemIndex === index ? { ...item, headingLevel: event.target.value } : item))}><option value="2">H2</option><option value="3">H3</option><option value="4">H4</option></select></label></div><label>Content<textarea className="seo-textarea" value={section.html || ''} onChange={(event) => setField('contentSections', mapped.contentSections.map((item, itemIndex) => itemIndex === index ? { ...item, html: event.target.value } : item))} /></label></section>)}</div>}
          {reviewTab === 3 && <div className="document-section-list"><section><div className="document-section-title"><strong>Contact Details</strong></div>{[['heading','Contact Section Heading'],['introduction','Contact Introduction'],['phone','Phone'],['whatsappUrl','WhatsApp Link'],['email','Email'],['websiteUrl','Website'],['primaryLinkTitle','Primary Service Link Title'],['primaryLinkUrl','Primary Service Link URL'],['secondaryLinkTitle','Secondary Service Link Title'],['secondaryLinkUrl','Secondary Service Link URL'],['calculatorUrl','Budget Calculator URL'],['galleryUrl','Project Gallery URL'],['officeAddress','Office Address'],['freeQuoteText','Free Quote Text'],['closingParagraph','Contact Closing Paragraph']].map(([key,label]) => <label key={key}>{label}{/introduction|closingParagraph/.test(key) ? <textarea className="seo-textarea" value={mapped.contactDetails?.[key] || ''} onChange={(event) => setField('contactDetails', { ...mapped.contactDetails, [key]: event.target.value })} /> : <input className="seo-input" value={mapped.contactDetails?.[key] || ''} onChange={(event) => setField('contactDetails', { ...mapped.contactDetails, [key]: event.target.value })} />}</label>)}</section></div>}
          {reviewTab === 4 && <div className="document-section-list">{faqs.length ? faqs.map((faq, index) => <section key={faq.id || index}><div className="document-section-title"><b>Q{index + 1}</b><strong>{faq.question || 'Untitled FAQ'}</strong></div><label>Question<input className="seo-input" value={faq.question || ''} onChange={(event) => setField('faqs', faqs.map((item, itemIndex) => itemIndex === index ? { ...item, question: event.target.value } : item))} /></label><label>Answer<textarea className="seo-textarea" value={faq.answerHtml || ''} onChange={(event) => setField('faqs', faqs.map((item, itemIndex) => itemIndex === index ? { ...item, answerHtml: event.target.value } : item))} /></label></section>) : <div className="cms-empty">No FAQ pairs were found in the document.</div>}</div>}
          {reviewTab === 5 && <div className="document-unmapped">{unmapped.length ? unmapped.map((line, index) => <p key={`${line}-${index}`}>{line}</p>) : <div className="document-validation success">✓ No unmapped content. Every recognized field was assigned to the template.</div>}</div>}
        </div>
      </div>}

      <footer className="document-review-footer">
        <button type="button" className="seo-btn secondary" onClick={mapped ? resetReview : onClose} disabled={busy}>{mapped ? '↻ Re-Upload File' : 'Cancel'}</button>
        <div>{!mapped ? <button type="button" className="seo-btn" onClick={extract} disabled={busy}>{busy ? 'Extracting…' : '✧ Extract & Map Document'}</button> : <><button type="button" className="seo-btn preview" onClick={() => setPreview(true)} disabled={busy}>◉ Preview Template</button><button type="button" className="seo-btn draft" onClick={saveDraft} disabled={busy}>{busy ? 'Saving…' : '▣ Save Draft'}</button><button type="button" className="seo-btn edit" onClick={() => onOpenEditor?.({ ...mapped, status: 'DRAFT' })} disabled={busy}>✎ Edit Page</button><button type="button" className="seo-btn publish" onClick={() => onOpenEditor?.({ ...mapped, status: 'DRAFT' })} disabled={busy || errors.length > 0}>✓ Continue to Publish</button></>}</div>
      </footer>
    </div>
  </div>;
}
