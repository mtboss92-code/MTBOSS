'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import BlogArticle from '@/app/blog/BlogArticle';
import { emptyBlog, slugify } from '@/lib/content-import';

const TABS = ['Blog & SEO', 'Hero / Featured', 'Content', 'FAQs', 'Related Content', 'Schema (JSON-LD)'];
const DRAFT_KEY = (slug) => `mtboss-blog-draft-${slug || 'new'}`;

function move(list, index, direction) {
  const next = [...list]; const target = index + direction;
  if (target < 0 || target >= next.length) return list;
  [next[index], next[target]] = [next[target], next[index]]; return next;
}

function estimateReadTime(blog) {
  const text = [blog.excerpt, blog.introduction, ...(blog.sections || []).flatMap((section) => [section.heading, ...(section.content || []).flatMap((block) => [block.text, ...(block.items || [])])])].join(' ');
  return `${Math.max(1, Math.ceil(text.split(/\s+/).filter(Boolean).length / 200))} min read`;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function safeHref(value) {
  const href = String(value || '').trim();
  if (href.startsWith('/') || href.startsWith('#') || /^https?:\/\//i.test(href) || /^mailto:/i.test(href) || /^tel:/i.test(href)) return href;
  return '';
}

function inlineMarkdownToHtml(value) {
  return escapeHtml(value)
    .replace(/\[(.*?)\]\((.*?)\)/g, (_, label, href) => {
      const url = safeHref(href.replace(/&amp;/g, '&'));
      return url ? `<a href="${escapeHtml(url)}">${label}</a>` : label;
    })
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.*?)__/g, '<u>$1</u>')
    .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
}

function sectionHtml(section) {
  return (section.content || []).map((block) => {
    if (block.type === 'heading') return `<h${Math.min(4, Math.max(2, block.level || 3))}>${inlineMarkdownToHtml(block.text)}</h${Math.min(4, Math.max(2, block.level || 3))}>`;
    if (block.type === 'bullets' || block.type === 'numberedList') { const tag = block.type === 'bullets' ? 'ul' : 'ol'; return `<${tag}>${(block.items || []).map((item) => `<li>${inlineMarkdownToHtml(item)}</li>`).join('')}</${tag}>`; }
    if (block.type === 'quote') return `<blockquote>${inlineMarkdownToHtml(block.text)}</blockquote>`;
    if (block.type === 'divider') return '<hr>';
    if (block.type === 'image') return `<figure data-image-url="${escapeHtml(block.url)}" data-image-alt="${escapeHtml(block.alt)}" contenteditable="false">[Image: ${escapeHtml(block.url)} | ${escapeHtml(block.alt)}]</figure>`;
    if (block.type === 'table') return `<table><thead><tr>${(block.headers || []).map((cell) => `<th>${inlineMarkdownToHtml(cell)}</th>`).join('')}</tr></thead><tbody>${(block.rows || []).map((row) => `<tr>${row.map((cell) => `<td>${inlineMarkdownToHtml(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    if (!['paragraph'].includes(block.type)) return `<div data-preserved-block="${escapeHtml(encodeURIComponent(JSON.stringify(block)))}" contenteditable="false">${inlineMarkdownToHtml(block.title || block.text || `[${block.type} block]`)}</div>`;
    return `<p>${inlineMarkdownToHtml(block.text)}</p>`;
  }).join('') || '<p><br></p>';
}

function nodeToMarkdown(node) {
  if (node.nodeType === Node.TEXT_NODE) return node.nodeValue || '';
  if (node.nodeType !== Node.ELEMENT_NODE) return '';
  const tag = node.tagName.toLowerCase();
  const content = [...node.childNodes].map(nodeToMarkdown).join('');
  if (tag === 'strong' || tag === 'b') return `**${content}**`;
  if (tag === 'em' || tag === 'i') return `*${content}*`;
  if (tag === 'u') return `__${content}__`;
  if (tag === 'a') { const href = safeHref(node.getAttribute('href')); return href ? `[${content}](${href})` : content; }
  if (tag === 'br') return '\n';
  return content;
}

function richHtmlToBlocks(html) {
  if (typeof window === 'undefined') return [];
  const documentNode = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  const root = documentNode.body.firstElementChild; const blocks = [];
  for (const node of root?.children || []) {
    const tag = node.tagName.toLowerCase(); const text = nodeToMarkdown(node).trim();
    if (node.dataset.preservedBlock) { try { blocks.push(JSON.parse(decodeURIComponent(node.dataset.preservedBlock))); } catch { /* ignore malformed preserved blocks */ } continue; }
    if (/^h[2-4]$/.test(tag) && text) blocks.push({ type: 'heading', level: Number(tag[1]), text });
    else if (tag === 'p' && text) blocks.push({ type: 'paragraph', text });
    else if ((tag === 'ul' || tag === 'ol') && text) blocks.push({ type: tag === 'ul' ? 'bullets' : 'numberedList', items: [...node.querySelectorAll(':scope > li')].map((item) => nodeToMarkdown(item).trim()).filter(Boolean) });
    else if (tag === 'blockquote' && text) blocks.push({ type: 'quote', text });
    else if (tag === 'hr') blocks.push({ type: 'divider' });
    else if (tag === 'figure' && node.dataset.imageUrl) blocks.push({ type: 'image', url: node.dataset.imageUrl, alt: node.dataset.imageAlt || '' });
    else if (tag === 'table') {
      const rows = [...node.querySelectorAll('tr')].map((row) => [...row.querySelectorAll('th,td')].map((cell) => nodeToMarkdown(cell).trim())).filter((row) => row.length);
      if (rows.length) blocks.push({ type: 'table', headers: rows[0], rows: rows.slice(1) });
    }
  }
  return blocks.length ? blocks : [{ type: 'paragraph', text: '' }];
}

function RichSectionEditor({ section, onChange }) {
  const editorRef = useRef(null);
  const command = (name, value = null) => { editorRef.current?.focus(); document.execCommand(name, false, value); };
  return <div className="cms-rich-wrap">
    <div className="cms-rich-toolbar" aria-label="Content formatting toolbar">
      <button type="button" onClick={() => command('bold')} title="Bold"><b>B</b></button><button type="button" onClick={() => command('italic')} title="Italic"><i>I</i></button><button type="button" onClick={() => command('underline')} title="Underline"><u>U</u></button>
      <button type="button" onClick={() => command('formatBlock', 'h2')}>H2</button><button type="button" onClick={() => command('formatBlock', 'h3')}>H3</button><button type="button" onClick={() => command('formatBlock', 'h4')}>H4</button>
      <button type="button" onClick={() => command('insertUnorderedList')}>• List</button><button type="button" onClick={() => command('insertOrderedList')}>1. List</button><button type="button" onClick={() => command('formatBlock', 'blockquote')}>Quote</button>
      <button type="button" onClick={() => { const url = window.prompt('Link URL'); if (url) command('createLink', url); }}>Link</button><button type="button" onClick={() => command('undo')}>↶</button><button type="button" onClick={() => command('redo')}>↷</button>
    </div>
    <div ref={editorRef} className="cms-rich-editor" contentEditable suppressContentEditableWarning dangerouslySetInnerHTML={{ __html: sectionHtml(section) }} onBlur={(event) => onChange({ ...section, content: richHtmlToBlocks(event.currentTarget.innerHTML) })} />
  </div>;
}

const BLOG_REVIEW_TABS = ['SEO & Metadata', 'Hero Banner', 'Sections', 'FAQs', 'Unmapped'];

function BlogImportReview({ result, file, onReset, onApply }) {
  const [tab, setTab] = useState(0);
  const [preview, setPreview] = useState(false);
  const [mapped, setMapped] = useState(() => ({
    ...emptyBlog(), ...result.data,
    sections: Array.isArray(result.data?.sections) ? result.data.sections : [],
    faqs: Array.isArray(result.data?.faqs) ? result.data.faqs : [],
  }));
  const review = result.review || {};
  const errors = result.validation?.errors || [];
  const warnings = result.validation?.warnings || [];
  const unmapped = review.unmappedContent || [];
  const placeholders = review.placeholders || [];
  const set = (key, value) => setMapped((current) => ({ ...current, [key]: value }));
  const article = {
    ...mapped,
    author_name: mapped.author,
    cover_image: mapped.featuredImageUrl,
    featured_image_alt: mapped.featuredImageAlt,
    read_time: mapped.readTime || estimateReadTime(mapped),
    publish_date: mapped.publishDate,
    sections_json: mapped.sections,
    faqs_json: mapped.faqs,
    hero_json: { badge: mapped.heroBadge, heading: mapped.heroHeading, ctaLabel: mapped.heroCtaLabel, ctaHref: mapped.heroCtaHref },
    render_source: 'blocks',
  };
  const format = file ? `${String(result.source || '').toUpperCase()} • ${(file.size / 1024).toFixed(1)} KB` : `PASTE • ${String(result.rawText || '').length.toLocaleString()} chars`;

  if (preview) return <div className="cms-preview-overlay document-import-preview"><div className="cms-preview-toolbar"><strong>IMPORTED BLOG PREVIEW</strong><span>/blog/{mapped.slug || '[slug]'}</span><button type="button" className="seo-btn secondary" onClick={() => setPreview(false)}>Exit Preview</button></div><div className="cms-preview-stage"><div className="lp-frame desktop"><BlogArticle blog={article} embedded /></div></div></div>;

  return <>
    <div className="document-review-body">
      <div className="document-review-summary">
        <div><span>Document Name</span><strong>{file?.name || 'Pasted blog content'}</strong></div>
        <div><span>Format / Size</span><strong>{format}</strong></div>
        <div><span>Mapped Sections</span><strong>{mapped.sections.length} Sections Mapped</strong></div>
        <div><span>FAQs Extracted</span><strong>{mapped.faqs.length} Q&amp;A Pairs</strong></div>
      </div>
      {!errors.length ? <div className="document-validation success">ⓘ All essential template validation passed <small>Ready to preview, save as draft, or continue editing.</small></div> : <div className="document-validation error"><strong>Missing required fields</strong><small>{errors.join(' ')}</small></div>}
      {(warnings.length > 0 || placeholders.length > 0) && <div className="document-recommendations"><strong>⚠ Recommended Improvements:</strong><ul>{warnings.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}{placeholders.length > 0 && <li>Replace unresolved placeholders: {placeholders.join(', ')}</li>}</ul></div>}

      <nav className="document-review-tabs">{BLOG_REVIEW_TABS.map((label, index) => <button type="button" key={label} className={tab === index ? 'on' : ''} onClick={() => setTab(index)}>{label}{index === 2 ? ` (${mapped.sections.length})` : index === 3 ? ` (${mapped.faqs.length})` : index === 4 ? ` (${unmapped.length})` : ''}</button>)}</nav>

      <div className="document-review-form seo-form">
        {tab === 0 && <>
          <label>Target URL Slug * <span className="import-path">/blog/{mapped.slug || '[slug]'}</span><input className="seo-input" value={mapped.slug || ''} onChange={(event) => set('slug', slugify(event.target.value))} /></label>
          <label>Meta Title <span className="import-char-count">{String(mapped.metaTitle || '').length}/60 chars</span><input className="seo-input" value={mapped.metaTitle || ''} onChange={(event) => set('metaTitle', event.target.value)} /></label>
          <label>Meta Description <span className="import-char-count">{String(mapped.metaDescription || '').length}/160 chars</span><textarea className="seo-textarea" value={mapped.metaDescription || ''} onChange={(event) => set('metaDescription', event.target.value)} /></label>
          <div className="seo-row"><label>Primary Keyword<input className="seo-input" value={mapped.focusKeyword || ''} onChange={(event) => set('focusKeyword', event.target.value)} /></label><label>Secondary Keywords<input className="seo-input" value={(mapped.secondaryKeywords || []).join(', ')} onChange={(event) => set('secondaryKeywords', event.target.value.split(',').map((item) => item.trim()).filter(Boolean))} /></label></div>
          <label>Canonical URL<input className="seo-input" value={mapped.canonicalUrl || ''} onChange={(event) => set('canonicalUrl', event.target.value)} /></label>
        </>}
        {tab === 1 && <>
          <label>Blog Title<input className="seo-input" value={mapped.title || ''} onChange={(event) => set('title', event.target.value)} /></label>
          <div className="seo-row"><label>Hero Badge<input className="seo-input" value={mapped.heroBadge || ''} onChange={(event) => set('heroBadge', event.target.value)} /></label><label>Hero H1<input className="seo-input" value={mapped.heroHeading || ''} onChange={(event) => set('heroHeading', event.target.value)} /></label></div>
          <label>Excerpt<textarea className="seo-textarea" value={mapped.excerpt || ''} onChange={(event) => set('excerpt', event.target.value)} /></label>
          <label>Hero Subtitle<textarea className="seo-textarea" value={mapped.subtitle || ''} onChange={(event) => set('subtitle', event.target.value)} /></label>
          <div className="seo-row"><label>Featured Image URL<input className="seo-input" value={mapped.featuredImageUrl || ''} onChange={(event) => set('featuredImageUrl', event.target.value)} /></label><label>Image Alt Text<input className="seo-input" value={mapped.featuredImageAlt || ''} onChange={(event) => set('featuredImageAlt', event.target.value)} /></label></div>
          <div className="seo-row"><label>CTA Text<input className="seo-input" value={mapped.heroCtaLabel || ''} onChange={(event) => set('heroCtaLabel', event.target.value)} /></label><label>CTA Link<input className="seo-input" value={mapped.heroCtaHref || ''} onChange={(event) => set('heroCtaHref', event.target.value)} /></label></div>
        </>}
        {tab === 2 && <div className="document-section-list">{mapped.sections.length ? mapped.sections.map((section, index) => <section key={section.id || index}><div className="document-section-title"><b>#{index + 1}</b><strong>{section.heading || 'Untitled Section'}</strong></div><div className="seo-row"><label>Section Heading<input className="seo-input" value={section.heading || ''} onChange={(event) => set('sections', mapped.sections.map((item, itemIndex) => itemIndex === index ? { ...item, heading: event.target.value, anchor: slugify(event.target.value) } : item))} /></label><label>Heading Level<select className="seo-select" value={section.headingLevel || 2} onChange={(event) => set('sections', mapped.sections.map((item, itemIndex) => itemIndex === index ? { ...item, headingLevel: Number(event.target.value) } : item))}><option value="2">H2</option><option value="3">H3</option><option value="4">H4</option></select></label></div><label>Body Content<RichSectionEditor section={section} onChange={(next) => set('sections', mapped.sections.map((item, itemIndex) => itemIndex === index ? next : item))} /></label></section>) : <div className="cms-empty">No content sections were mapped. Check the Unmapped tab or edit the document labels.</div>}</div>}
        {tab === 3 && <div className="document-section-list">{mapped.faqs.length ? mapped.faqs.map((faq, index) => <section key={faq.id || index}><div className="document-section-title"><b>Q{index + 1}</b><strong>{faq.question || 'Untitled FAQ'}</strong></div><label>Question<input className="seo-input" value={faq.question || ''} onChange={(event) => set('faqs', mapped.faqs.map((item, itemIndex) => itemIndex === index ? { ...item, question: event.target.value } : item))} /></label><label>Answer<textarea className="seo-textarea" value={faq.answer || ''} onChange={(event) => set('faqs', mapped.faqs.map((item, itemIndex) => itemIndex === index ? { ...item, answer: event.target.value } : item))} /></label></section>) : <div className="cms-empty">No FAQ pairs were found in the document.</div>}</div>}
        {tab === 4 && <div className="document-unmapped">{unmapped.length ? unmapped.map((line, index) => <p key={`${line}-${index}`}>{line}</p>) : <div className="document-validation success">✓ No unmapped content. Every recognized field was assigned to the template.</div>}</div>}
      </div>
    </div>
    <footer className="document-review-footer"><button type="button" className="seo-btn secondary" onClick={onReset}>↻ Re-Upload File</button><div><button type="button" className="seo-btn preview" onClick={() => setPreview(true)}>◉ Preview Template</button><button type="button" className="seo-btn draft" onClick={() => onApply(mapped, review, 'save')}>▣ Save Draft</button><button type="button" className="seo-btn edit" onClick={() => onApply(mapped, review, 'edit')}>✎ Edit Blog</button><button type="button" className="seo-btn publish" disabled={errors.length > 0} onClick={() => onApply(mapped, review, 'submit')}>✓ Submit Blog</button></div></footer>
  </>;
}

function ImportModal({ open, onClose, onApply }) {
  const [mode, setMode] = useState('upload'); const [busy, setBusy] = useState(false); const [message, setMessage] = useState('');
  const [result, setResult] = useState(null); const [file, setFile] = useState(null); const pasteRef = useRef(null);
  useEffect(() => { if (open) { setResult(null); setMessage(''); setFile(null); } }, [open]);
  if (!open) return null;
  async function readResponse(response) { const text = await response.text(); try { return text ? JSON.parse(text) : {}; } catch { return { error: 'The server returned an invalid response.' }; } }
  async function extract() {
    setBusy(true); setMessage('Extracting and mapping document…');
    try {
      let response;
      if (mode === 'upload') { if (!file) { setMessage('Choose a DOCX, TXT or PDF file.'); setBusy(false); return; } const body = new FormData(); body.append('file', file); response = await fetch('/api/seo/blogs/parse-content', { method: 'POST', body }); }
      else { const html = pasteRef.current?.innerHTML || ''; if (!html.replace(/<[^>]+>/g, '').trim()) { setMessage('Paste structured content first.'); setBusy(false); return; } response = await fetch('/api/seo/blogs/parse-content', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ html }) }); }
      const json = await readResponse(response); if (!response.ok) { setMessage(json.error || 'Could not parse this document.'); return; }
      setResult(json); setMessage('Mapping complete. Review the extracted content before applying it.');
    } catch (error) { console.error('Blog import failed:', error); setMessage('Could not connect to the document parser.'); }
    finally { setBusy(false); }
  }
  return <div className="cms-import-backdrop" role="dialog" aria-modal="true" aria-labelledby="import-blog-title">
    <div className={`cms-import-modal ${result ? 'reviewing' : ''}`}>
      <header className="cms-import-head"><div className="cms-import-icon">⇧</div><div><h2 id="import-blog-title">Import Blog Document</h2><p>Upload DOCX, TXT or PDF to map content to the MT BOSS blog template</p></div><button type="button" className="cms-modal-close" onClick={onClose}>×</button></header>
      {!result ? <div className="cms-import-body">
        <div className="cms-import-tabs"><button type="button" className={mode === 'upload' ? 'on' : ''} onClick={() => setMode('upload')}>⇧ Upload Word / Text File</button><button type="button" className={mode === 'paste' ? 'on' : ''} onClick={() => setMode('paste')}>▤ Paste Raw Text / Template</button></div>
        {mode === 'upload' ? <label className={`cms-import-drop ${file ? 'selected' : ''}`}><span className="cms-cloud">⇧</span><strong>{file ? file.name : 'Drag & drop your blog document here, or browse files'}</strong><small>Supported Formats: .docx, .txt, .pdf (Max: 10 MB)</small><input type="file" hidden accept=".docx,.txt,.pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,application/pdf" onChange={(event) => setFile(event.target.files?.[0] || null)} /></label> : <div><div ref={pasteRef} className="cms-import-paste" contentEditable suppressContentEditableWarning data-placeholder="Paste a completed template, Markdown or plain text here…" /></div>}
        <div className="cms-import-samples"><span>Need a reference document format?</span><Link href="/api/seo/imports/template?type=blog&format=docx">↓ Sample .DOCX</Link></div>
        {message && <div className={`seo-alert ${result ? 'seo-success' : ''}`}>{message}</div>}
      </div> : <BlogImportReview result={result} file={file} onReset={() => { setResult(null); setMessage(''); }} onApply={onApply} />}
      {!result && <footer className="cms-import-foot"><button type="button" className="seo-btn secondary" onClick={onClose}>Cancel</button><div><button type="button" className="seo-btn" disabled={busy || (mode === 'upload' && !file)} onClick={extract}>{busy ? 'Extracting…' : '✧ Extract & Map Document'}</button></div></footer>}
    </div>
  </div>;
}

function FieldError({ error }) { return error ? <span className="cms-field-error">{error}</span> : null; }

export default function BlogEditor({ value, onChange, onSave, onSubmit, saving = false, message = '', startInImport = false, fieldErrors = {}, savedAt = 0 }) {
  const blog = { ...emptyBlog(), ...value, sections: value?.sections?.length ? value.sections : [{ id: 'section-1', heading: '', headingLevel: 2, anchor: '', layout: 'standard', content: [{ type: 'paragraph', text: '' }] }], faqs: Array.isArray(value?.faqs) ? value.faqs : [], relatedContent: Array.isArray(value?.relatedContent) ? value.relatedContent : [] };
  const [tab, setTab] = useState(0); const [preview, setPreview] = useState(false); const [device, setDevice] = useState('desktop');
  const [importOpen, setImportOpen] = useState(startInImport); const [notice, setNotice] = useState(''); const [restored, setRestored] = useState(false);
  const [schemaText, setSchemaText] = useState(() => typeof value?.schemaJson === 'string' ? value.schemaJson : value?.schemaJson ? JSON.stringify(value.schemaJson, null, 2) : '');
  const [relatedSearch, setRelatedSearch] = useState(''); const [relatedResults, setRelatedResults] = useState([]);
  const savedAckRef = useRef(savedAt);
  const draftKey = DRAFT_KEY(blog.slug || 'new');
  const set = (key, next) => onChange({ ...blog, [key]: next });
  const setSection = (index, next) => set('sections', blog.sections.map((item, i) => i === index ? next : item));
  const tabErrors = useMemo(() => [Object.keys(fieldErrors).filter((key) => ['title', 'slug', 'category', 'author', 'seo'].includes(key)).length, Object.keys(fieldErrors).filter((key) => ['featuredImageUrl', 'featuredImageAlt'].includes(key)).length, fieldErrors.content ? 1 : 0, fieldErrors.faqs ? 1 : 0, fieldErrors.relatedContent ? 1 : 0, fieldErrors.schemaJson ? 1 : 0], [fieldErrors]);

  useEffect(() => {
    if (savedAt && savedAckRef.current !== savedAt) {
      savedAckRef.current = savedAt;
      try { localStorage.removeItem(DRAFT_KEY(value?.slug || 'new')); localStorage.removeItem('mtboss-blog-draft-new'); } catch { /* unavailable */ }
      return undefined;
    }
    const timer = setTimeout(() => { try { localStorage.setItem(DRAFT_KEY(value?.slug || 'new'), JSON.stringify(value || emptyBlog())); } catch { /* unavailable */ } }, 800);
    return () => clearTimeout(timer);
  }, [value, savedAt]);
  useEffect(() => { if (!relatedSearch.trim()) return undefined; const timer = setTimeout(async () => { try { const [blogsResponse, pagesResponse] = await Promise.all([fetch(`/api/seo/blogs?search=${encodeURIComponent(relatedSearch)}&limit=20`), fetch(`/api/seo/pages?search=${encodeURIComponent(relatedSearch)}&status=PUBLISHED&limit=20`)]); const [blogsJson, pagesJson] = await Promise.all([blogsResponse.json(), pagesResponse.json()]); const blogs = (blogsJson.data || []).filter((item) => String(item.id) !== String(blog.id || '')).map((item) => ({ type: 'blog', id: item.id, title: item.title, slug: item.slug, href: `/blog/${item.slug}` })); const pages = (pagesJson.data || pagesJson.rows || []).map((item) => ({ type: 'page', id: item.id, title: item.title || item.page_name || item.slug, slug: item.slug, href: item.page_path || `/${item.slug}` })); setRelatedResults([...blogs, ...pages]); } catch (error) { console.error('Related content search failed:', error); setNotice('Related content could not be loaded.'); } }, 250); return () => clearTimeout(timer); }, [relatedSearch, blog.id]);

  useEffect(() => { const first = Object.keys(fieldErrors)[0]; if (!first) return undefined; const map = { title: 0, slug: 0, category: 0, author: 0, featuredImageUrl: 1, featuredImageAlt: 1, content: 2, faqs: 3, relatedContent: 4, schemaJson: 5 }; const timer = setTimeout(() => { setTab(map[first] ?? 0); document.querySelector(`[data-field="${first}"]`)?.focus(); }, 20); return () => clearTimeout(timer); }, [fieldErrors]);

  const articlePreview = { ...blog, author_name: blog.author, cover_image: blog.featuredImageUrl, featured_image_alt: blog.featuredImageAlt, read_time: blog.readTime || estimateReadTime(blog), publish_date: blog.publishDate, sections_json: blog.sections, faqs: blog.faqs, render_source: 'blocks', meta_title: blog.metaTitle, meta_description: blog.metaDescription, canonical_url: blog.canonicalUrl };
  function changeTitle(title) { const previousGenerated = slugify(blog.title || ''); onChange({ ...blog, title, slug: !blog.slug || blog.slug === previousGenerated ? slugify(title) : blog.slug }); }
  function restoreDraft() { try { const raw = localStorage.getItem(draftKey) || localStorage.getItem('mtboss-blog-draft-new'); if (!raw) return setNotice('No recoverable local draft was found.'); onChange(JSON.parse(raw)); setRestored(true); setNotice('Local draft restored.'); } catch { setNotice('Could not restore the local draft.'); } }
  function discardDraft() { try { localStorage.removeItem(draftKey); localStorage.removeItem('mtboss-blog-draft-new'); } catch { /* unavailable */ } setRestored(false); setNotice('Local draft discarded.'); }
  function applyImport(data, _review, action = 'edit') {
    const next = { ...blog, ...data, sections: data.sections?.length ? data.sections : blog.sections, faqs: data.faqs || blog.faqs };
    onChange(next); setImportOpen(false); setTab(0);
    if (action === 'save') { setNotice('Imported content mapped. Saving draft…'); void onSave(next); }
    else if (action === 'submit') { setNotice('Imported content mapped. Validating for approval…'); void onSubmit(next); }
    else setNotice('Imported content mapped successfully. Continue editing or save the draft.');
  }
  function validateSchema() { if (!schemaText.trim()) return setNotice('Schema is empty. It may remain empty for a draft.'); try { JSON.parse(schemaText); setNotice('Schema JSON is valid.'); } catch (error) { setNotice(`Invalid schema: ${error.message}`); } }
  function formatSchema() { try { const next = JSON.stringify(JSON.parse(schemaText || '{}'), null, 2); setSchemaText(next); set('schemaJson', next); setNotice('Schema JSON formatted.'); } catch { setNotice('Invalid JSON — formatting was not applied.'); } }

  if (preview) return <div className="cms-preview-overlay"><div className="cms-preview-toolbar"><strong>LIVE BLOG PREVIEW</strong><span className="lp-url">/blog/{blog.slug || '[slug]'}</span><div className="lp-devices">{['desktop', 'tablet', 'mobile'].map((item) => <button key={item} type="button" className={device === item ? 'on' : ''} onClick={() => setDevice(item)}>{item}</button>)}<button type="button" className="seo-btn secondary" onClick={() => setPreview(false)}>Exit Preview</button></div></div><div className="cms-preview-stage"><div className={`lp-frame ${device}`}><BlogArticle blog={articlePreview} embedded /></div></div></div>;

  return <div className="cms-wizard">
    <ImportModal open={importOpen} onClose={() => setImportOpen(false)} onApply={applyImport} />
    <header className="cms-editor-head"><div className="cms-editor-title"><button type="button" className="cms-back" onClick={() => onChange(null)}>← Back</button><div><div className="cms-title-line"><h1>{blog.id || value?.slug ? 'Edit Blog' : 'Add New Blog'}</h1>{restored && <span className="cms-restored">• Draft Restored</span>}</div><p>Path: <code>/blog/{blog.slug || '[slug]'}</code> <button type="button" className="cms-discard" onClick={discardDraft}>Discard Draft</button></p></div></div><div className="cms-editor-actions"><span className={`cms-status ${blog.status === 'PUBLISHED' ? 'green' : blog.status === 'PENDING_APPROVAL' ? 'amber' : 'grey'}`}>• {blog.status || 'DRAFT'}</span><button type="button" className="seo-btn outline" onClick={() => setImportOpen(true)}>Import</button><button type="button" className="seo-btn outline" onClick={() => setPreview(true)}>◉ Preview</button><button type="button" className="seo-btn secondary" disabled={saving} onClick={() => onSave()}>{saving ? 'Saving…' : 'Save Draft'}</button><button type="button" className="seo-btn" disabled={saving} onClick={() => onSubmit()}>{saving ? 'Saving…' : 'Submit for Approval'}</button></div></header>

    {(message || notice) && <div className={`seo-alert ${/success|saved|submitted|restored|mapped|valid|formatted/i.test(`${message} ${notice}`) ? 'seo-success' : ''}`}>{message || notice}</div>}
    {Object.keys(fieldErrors).length > 0 && <div className="cms-validation"><strong>Please correct the highlighted fields.</strong>{Object.entries(fieldErrors).map(([key, error]) => <button type="button" key={key} onClick={() => { const targetTab = { title: 0, slug: 0, category: 0, author: 0, content: 2, faqs: 3, schemaJson: 5 }[key] ?? 0; setTab(targetTab); setTimeout(() => document.querySelector(`[data-field="${key}"]`)?.focus(), 20); }}>{error}</button>)}</div>}

    <nav className="cms-wizard-tabs" aria-label="Blog editor steps">{TABS.map((label, index) => <button key={label} type="button" className={tab === index ? 'on' : ''} onClick={() => setTab(index)}><span>{index + 1}.</span> {label}{tabErrors[index] > 0 && <b className="cms-error-count">{tabErrors[index]}</b>}</button>)}</nav>

    <main className="cms-editor-card seo-form">
      {tab === 0 && <><div className="cms-section-heading"><h2>Blog Information & Search Optimization</h2><p>Core article details and metadata used by search engines.</p></div><div className="seo-row"><label>Blog Title *<input data-field="title" aria-invalid={Boolean(fieldErrors.title)} className={`seo-input ${fieldErrors.title ? 'invalid' : ''}`} value={blog.title} onChange={(event) => changeTitle(event.target.value)} /><FieldError error={fieldErrors.title} /></label><label>URL Slug *<div className="cms-slug-input"><span>/blog/</span><input data-field="slug" aria-invalid={Boolean(fieldErrors.slug)} className={`seo-input ${fieldErrors.slug ? 'invalid' : ''}`} value={blog.slug} onChange={(event) => set('slug', slugify(event.target.value))} /></div><FieldError error={fieldErrors.slug} /></label></div><label>Short Summary / Excerpt<textarea className="seo-textarea tall" value={blog.excerpt || ''} onChange={(event) => set('excerpt', event.target.value)} /></label><div className="seo-row"><label>Author<input data-field="author" className={`seo-input ${fieldErrors.author ? 'invalid' : ''}`} value={blog.author || ''} placeholder="Defaults to signed-in SEO Manager" onChange={(event) => set('author', event.target.value)} /><FieldError error={fieldErrors.author} /></label><label>Category<select data-field="category" className={`seo-select ${fieldErrors.category ? 'invalid' : ''}`} value={blog.category || 'Uncategorized'} onChange={(event) => set('category', event.target.value)}>{['Uncategorized', 'Construction Guide', 'Building Materials', 'Real Estate', 'Vastu & Architecture'].map((item) => <option key={item}>{item}</option>)}</select><FieldError error={fieldErrors.category} /></label></div><div className="seo-row"><label>Tags (comma-separated)<input className="seo-input" value={(blog.tags || []).join(', ')} onChange={(event) => set('tags', event.target.value.split(',').map((item) => item.trim()).filter(Boolean))} /></label><label>Publish Date<input className="seo-input" type="date" value={String(blog.publishDate || '').slice(0, 10)} onChange={(event) => set('publishDate', event.target.value || null)} /></label></div><hr className="cms-divider"/><div className="seo-row"><label>SEO Title <span className="seo-char">{(blog.metaTitle || '').length}/60</span><input className="seo-input" value={blog.metaTitle || ''} onChange={(event) => set('metaTitle', event.target.value)} /></label><label>Primary Keyword<input className="seo-input" value={blog.focusKeyword || ''} onChange={(event) => set('focusKeyword', event.target.value)} /></label></div><label>Meta Description <span className="seo-char">{(blog.metaDescription || '').length}/160</span><textarea className="seo-textarea tall" value={blog.metaDescription || ''} onChange={(event) => set('metaDescription', event.target.value)} /></label><div className="seo-row"><label>Secondary Keywords<input className="seo-input" value={(blog.secondaryKeywords || []).join(', ')} onChange={(event) => set('secondaryKeywords', event.target.value.split(',').map((item) => item.trim()).filter(Boolean))} /></label><label>Canonical URL<input className="seo-input" value={blog.canonicalUrl || ''} onChange={(event) => set('canonicalUrl', event.target.value)} /></label></div><div className="seo-row"><label>Open Graph Title<input className="seo-input" value={blog.ogTitle || ''} onChange={(event) => set('ogTitle', event.target.value)} /></label><label>Open Graph Image URL<input className="seo-input" value={blog.ogImageUrl || ''} onChange={(event) => set('ogImageUrl', event.target.value)} /></label></div><label>Open Graph Description<textarea className="seo-textarea" value={blog.ogDescription || ''} onChange={(event) => set('ogDescription', event.target.value)} /></label><div className="cms-check-row"><label><input type="checkbox" checked={blog.robotsIndex !== false} onChange={(event) => set('robotsIndex', event.target.checked)} /> Index</label><label><input type="checkbox" checked={blog.robotsFollow !== false} onChange={(event) => set('robotsFollow', event.target.checked)} /> Follow</label></div></>}

      {tab === 1 && <><div className="cms-section-heading"><h2>Hero Banner & Featured Article Media</h2><p>The title area shown at the top of the public blog.</p></div><label>Hero Badge Pill Text<input className="seo-input" value={blog.heroBadge || ''} onChange={(event) => set('heroBadge', event.target.value)} /></label><label>Hero / H1 Title<input className="seo-input" value={blog.heroHeading || blog.title || ''} onChange={(event) => set('heroHeading', event.target.value)} /></label><label>Hero Subtitle<textarea className="seo-textarea tall" value={blog.subtitle || ''} onChange={(event) => set('subtitle', event.target.value)} /></label><div className="seo-row"><label>Featured Image URL<input data-field="featuredImageUrl" className="seo-input" value={blog.featuredImageUrl || ''} onChange={(event) => set('featuredImageUrl', event.target.value)} /></label><label>Image Alt Text<input data-field="featuredImageAlt" className="seo-input" value={blog.featuredImageAlt || ''} onChange={(event) => set('featuredImageAlt', event.target.value)} /></label></div><div className="cms-image-drop">{blog.featuredImageUrl ? <img src={blog.featuredImageUrl} alt={blog.featuredImageAlt || ''} /> : <><span>⇧</span><strong>Paste an image URL above</strong><small>Recommended: 1200 × 630</small></>}</div><div className="seo-row"><label>Primary Button Text<input className="seo-input" value={blog.heroCtaLabel || ''} onChange={(event) => set('heroCtaLabel', event.target.value)} /></label><label>Primary Button Link<input className="seo-input" value={blog.heroCtaHref || ''} onChange={(event) => set('heroCtaHref', event.target.value)} /></label></div><div className="seo-row"><label>Reading Time<input className="seo-input" value={blog.readTime || estimateReadTime(blog)} onChange={(event) => set('readTime', event.target.value)} /></label><label>Status<input className="seo-input" value={blog.status || 'DRAFT'} disabled /></label></div><label>Introduction<textarea className="seo-textarea tall" value={blog.introduction || ''} onChange={(event) => set('introduction', event.target.value)} /></label></>}

      {tab === 2 && <><div className="cms-section-heading action"><div><h2>Content Sections</h2><p>Each section automatically creates an anchor in the table of contents.</p></div><button type="button" className="seo-btn" onClick={() => set('sections', [...blog.sections, { id: `section-${Date.now()}`, heading: 'New Section Heading', headingLevel: 2, anchor: 'new-section-heading', layout: 'standard', content: [{ type: 'paragraph', text: '' }] }])}>+ Add Content Section</button></div>{blog.sections.map((section, index) => <section className="cms-content-section" key={section.id || index}><header><span className="cms-section-number">#{index + 1}</span><strong>{section.heading || 'Introduction'}</strong><div><button type="button" onClick={() => set('sections', move(blog.sections, index, -1))}>↑</button><button type="button" onClick={() => set('sections', move(blog.sections, index, 1))}>↓</button><button type="button" onClick={() => set('sections', [...blog.sections.slice(0, index + 1), { ...section, id: `section-${Date.now()}` }, ...blog.sections.slice(index + 1)])}>Duplicate</button><button className="danger" type="button" onClick={() => set('sections', blog.sections.filter((_, itemIndex) => itemIndex !== index))}>Delete</button></div></header><div className="cms-section-fields"><label>Section Heading<input className="seo-input" value={section.heading || ''} onChange={(event) => setSection(index, { ...section, heading: event.target.value, anchor: section.anchor || slugify(event.target.value) })} /></label><label>Heading Level<select className="seo-select" value={section.headingLevel || 2} onChange={(event) => setSection(index, { ...section, headingLevel: Number(event.target.value) })}><option value="2">H2</option><option value="3">H3</option><option value="4">H4</option></select></label><label>Anchor<input className="seo-input" value={section.anchor || ''} onChange={(event) => setSection(index, { ...section, anchor: slugify(event.target.value) })} /></label><label>Layout<select className="seo-select" value={section.layout || 'standard'} onChange={(event) => setSection(index, { ...section, layout: event.target.value })}><option value="standard">Standard Text</option><option value="two-column">Two Columns</option><option value="highlight">Highlighted</option></select></label></div><label>Body Text / Explanation<RichSectionEditor section={section} onChange={(next) => setSection(index, next)} /></label></section>)}<button type="button" className="cms-add-section" onClick={() => set('sections', [...blog.sections, { id: `section-${Date.now()}`, heading: 'New Section Heading', headingLevel: 2, anchor: 'new-section-heading', layout: 'standard', content: [{ type: 'paragraph', text: '' }] }])}>＋ Add Another Content Section</button><FieldError error={fieldErrors.content} /></>}

      {tab === 3 && <><div className="cms-section-heading action"><div><h2>Frequently Asked Questions (FAQs)</h2><p>Displayed as an accordion and automatically included in FAQPage schema.</p></div><button type="button" className="seo-btn" onClick={() => set('faqs', [...blog.faqs, { question: '', answer: '' }])}>+ Add FAQ</button></div>{blog.faqs.map((faq, index) => <section className="cms-faq" key={index}><header><span>Q#{index + 1}</span><div><button type="button" onClick={() => set('faqs', move(blog.faqs, index, -1))}>↑</button><button type="button" onClick={() => set('faqs', move(blog.faqs, index, 1))}>↓</button><button className="danger" type="button" onClick={() => set('faqs', blog.faqs.filter((_, itemIndex) => itemIndex !== index))}>Delete</button></div></header><label>Question<input className="seo-input" value={faq.question || ''} onChange={(event) => set('faqs', blog.faqs.map((item, itemIndex) => itemIndex === index ? { ...item, question: event.target.value } : item))} /></label><label>Answer<textarea className="seo-textarea tall" value={faq.answer || ''} onChange={(event) => set('faqs', blog.faqs.map((item, itemIndex) => itemIndex === index ? { ...item, answer: event.target.value } : item))} /></label></section>)}{!blog.faqs.length && <div className="cms-empty">No FAQs added yet. This is optional for drafts.</div>}</>}

      {tab === 4 && <><div className="cms-section-heading"><h2>Related Content & Internal Linking</h2><p>Select published blogs and SEO landing pages. Self-links and duplicates are prevented.</p></div><input className="seo-input cms-related-search" placeholder="Search blogs or SEO pages by title or slug…" value={relatedSearch} onChange={(event) => setRelatedSearch(event.target.value)} /><div className="cms-select-grid">{(relatedSearch.trim() ? relatedResults : []).map((item) => { const selected = blog.relatedContent.some((entry) => String(entry.id) === String(item.id) && entry.type === item.type); return <label key={`${item.type}-${item.id}`} className={`cms-select-card ${selected ? 'on' : ''}`}><input type="checkbox" checked={selected} onChange={() => set('relatedContent', selected ? blog.relatedContent.filter((entry) => !(String(entry.id) === String(item.id) && entry.type === item.type)) : [...blog.relatedContent, item])} /><div><strong>{item.title}</strong><span>{item.href}</span></div></label>; })}</div>{relatedSearch && !relatedResults.length && <div className="cms-empty">No matching related content found.</div>}{blog.relatedContent.length > 0 && <section className="cms-selected-related"><h3>Selected items ({blog.relatedContent.length})</h3>{blog.relatedContent.map((item, index) => <div key={`${item.type}-${item.id}`}><span>{index + 1}. {item.title}</span><div><button type="button" onClick={() => set('relatedContent', move(blog.relatedContent, index, -1))}>↑</button><button type="button" onClick={() => set('relatedContent', move(blog.relatedContent, index, 1))}>↓</button><button type="button" onClick={() => set('relatedContent', blog.relatedContent.filter((_, itemIndex) => itemIndex !== index))}>Remove</button></div></div>)}</section>}</>}

      {tab === 5 && <><div className="cms-section-heading"><h2>Schema (JSON-LD)</h2><p>An empty schema is allowed for drafts. Validate it before approval.</p></div><div className="cms-schema-actions"><button type="button" className="seo-btn" onClick={validateSchema}>Validate JSON</button><button type="button" className="seo-btn secondary" onClick={formatSchema}>Format JSON</button><button type="button" className="seo-btn danger" onClick={() => { setSchemaText(''); set('schemaJson', ''); }}>Clear Schema</button><a className="seo-btn outline" href="https://search.google.com/test/rich-results" target="_blank" rel="noreferrer">Test in Google Rich Results</a></div><label>Schema Type<input className="seo-input" value={blog.schemaType || 'BlogPosting'} onChange={(event) => set('schemaType', event.target.value)} /></label><label>JSON-LD<textarea data-field="schemaJson" className={`seo-textarea cms-json ${fieldErrors.schemaJson ? 'invalid' : ''}`} value={schemaText} onChange={(event) => { setSchemaText(event.target.value); set('schemaJson', event.target.value); }} /><FieldError error={fieldErrors.schemaJson} /></label></>}
    </main>

    <footer className="cms-wizard-footer"><button type="button" className="seo-btn secondary" onClick={() => onChange(null)}>Cancel</button><div><button type="button" className="seo-btn secondary" disabled={tab === 0} onClick={() => setTab((current) => Math.max(0, current - 1))}>← Previous</button>{tab < TABS.length - 1 ? <button type="button" className="seo-btn" onClick={() => setTab((current) => Math.min(TABS.length - 1, current + 1))}>Next →</button> : <button type="button" className="seo-btn" disabled={saving} onClick={() => onSubmit()}>{saving ? 'Saving…' : 'Submit Blog'}</button>}</div></footer>
    {!restored && <button type="button" className="cms-restore-float" onClick={restoreDraft}>Restore local draft</button>}
  </div>;
}
