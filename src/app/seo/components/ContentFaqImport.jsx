'use client';
import { useEffect, useRef, useState } from 'react';

export default function ContentFaqImport({ page, revision, onApply, onRollback, canRollback, disabled, onBusyChange, placement = 'content' }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [pickerMode, setPickerMode] = useState('both');
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const isHeader = placement === 'header';
  useEffect(() => {
    if (!menuOpen) return undefined;
    function close(event) {
      if (event.key === 'Escape') setMenuOpen(false);
      if (event.type === 'pointerdown' && !event.target.closest('[data-seo-import-menu]')) setMenuOpen(false);
    }
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', close);
    return () => {
      document.removeEventListener('keydown', close);
      document.removeEventListener('pointerdown', close);
    };
  }, [menuOpen]);
  function working(value) { setBusy(value); onBusyChange?.(value); }

  async function importFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || busy || disabled) return;
    working(true); setError(''); setMessage('');
    try {
      const form = new FormData();
      form.append('scope', 'content'); form.append('file', file);
      const response = await fetch('/api/seo/pages/parse-content', { method: 'POST', body: form });
      const result = await response.json();
      if (!response.ok || !result.ok) throw Error(result.error || 'Could not read the file.');
      const fields = pickerMode === 'both' ? ['contentSections', 'faqs', 'contactDetails'] : [pickerMode];
      const patch = Object.fromEntries(fields.filter(key => Array.isArray(result.data[key]) ? result.data[key].length : result.data[key] && Object.keys(result.data[key]).length).map(key => [key, result.data[key]]));
      if (!Object.keys(patch).length) throw Error('No content found for the selected import option.');
      applyParsed(result);
    } catch (err) { setError(err.message); }
    finally { working(false); }
  }

  function applyParsed(result) {
    const fields = pickerMode === 'both' ? ['contentSections', 'faqs', 'contactDetails'] : [pickerMode];
    const patch = Object.fromEntries(fields.filter(key => Array.isArray(result.data[key]) ? result.data[key].length : result.data[key] && Object.keys(result.data[key]).length).map(key => [key, result.data[key]]));
    if (!Object.keys(patch).length) throw new Error('No content found for the selected import option.');
    onApply(patch, []);
    const path = page.externalId?.startsWith('hardcoded:/') ? page.externalId.slice(10) : '/' + page.slug;
    const mismatch = (result.reference?.['page id'] && result.reference['page id'] !== String(page.id)) ||
      (result.reference?.['public path'] && result.reference['public path'] !== path);
    setMessage('Content applied to this editor. Review the sections and click Publish.' +
      (mismatch ? ' The document references another page, and was applied to ' + path + '.' : '') +
      (result.warnings?.length ? ' ' + result.warnings.join(' ') : ''));
    setPasteOpen(false);
    requestAnimationFrame(() => document.getElementById('seo-content-sections-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  async function applyPastedText() {
    working(true); setError(''); setMessage('');
    try {
      const response = await fetch('/api/seo/pages/parse-content', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope: 'content', text: pasteText }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || 'Could not parse pasted content.');
      applyParsed(result);
      setPasteText('');
    } catch (err) { setError(err.message); }
    finally { working(false); }
  }

  async function download() {
    working(true); setError('');
    try {
      const response = await fetch('/api/seo/pages/' + page.id + '/content-download', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ revision, fields: ['contentSections', 'faqs', 'contactDetails'], content: { contentSections: page.contentSections, faqs: page.faqs, contactDetails: page.contactDetails } }),
      });
      if (!response.ok) throw Error((await response.json()).error || 'Download failed.');
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = url; link.download = 'MTBOSS_' + page.slug + '_Content_FAQs.docx'; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) { setError(err.message); }
    finally { working(false); }
  }

  return <div className={isHeader ? 'seo-import-header' : 'seo-card'} aria-label="Content download and import" aria-busy={busy} data-seo-import-menu>
    <input ref={input} type="file" accept=".docx,.txt" hidden disabled={busy || disabled} onChange={importFile} />
    {isHeader ? <div className="seo-import-menu-wrap">
      <button type="button" className="seo-btn" disabled={busy || disabled} aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}>Content Import ▾</button>
      {menuOpen && <div className="seo-import-backdrop" onClick={() => setMenuOpen(false)}>
      <div className="seo-import-menu" role="menu" onClick={event => event.stopPropagation()}>
        <button type="button" role="menuitem" disabled={busy || disabled} onClick={download}>Download Current Content &amp; FAQs</button>
        <button type="button" role="menuitem" disabled={busy || disabled} onClick={() => {setPickerMode('both');input.current?.click();setMenuOpen(false);}}>Import Content, FAQs &amp; Contact Details</button>
        <button type="button" role="menuitem" disabled={busy || disabled} onClick={() => {setPickerMode('contentSections');input.current?.click();setMenuOpen(false);}}>Import Content Only</button>
        <button type="button" role="menuitem" disabled={busy || disabled} onClick={() => {setPickerMode('faqs');input.current?.click();setMenuOpen(false);}}>Import FAQs Only</button>
        <button type="button" role="menuitem" disabled={busy || disabled} onClick={() => {setPickerMode('contactDetails');input.current?.click();setMenuOpen(false);}}>Import Contact Details Only</button>
        {canRollback && <button type="button" role="menuitem" disabled={busy || disabled} onClick={() => {onRollback();setMenuOpen(false);}}>Restore previous published content</button>}
        <button type="button" role="menuitem" disabled={busy || disabled} onClick={() => {setPasteOpen(true);setMenuOpen(false);}}>Paste Content &amp; FAQs</button>
      </div></div>}
    </div> : <>{message && <p role="status">{message}</p>}{error && <p role="alert">{error}</p>}</>}
    {isHeader && message && <p role="status">{message}</p>}{isHeader && error && <p role="alert">{error}</p>}
    {pasteOpen && <div className="seo-import-backdrop" onClick={() => setPasteOpen(false)}><section className="seo-import-menu seo-import-paste-dialog" role="dialog" aria-modal="true" aria-labelledby="seo-paste-title" onClick={event => event.stopPropagation()}>
      <h2 id="seo-paste-title">Paste Content &amp; FAQs</h2>
      <p>Paste headings, paragraphs, lists and FAQs. Use “Section Heading:” and “Section Content:” labels or H2/H3 headings.</p>
      <textarea autoFocus className="seo-textarea" value={pasteText} onChange={event => setPasteText(event.target.value)} placeholder={'H2: Main section\nParagraph text...\nH3: Subheading\n- Bullet point\n\nFREQUENTLY ASKED QUESTIONS\nQ: Question?\nA: Answer...'} style={{minHeight:240}} />
      <div className="seo-import-paste-actions"><button type="button" className="seo-btn secondary" onClick={() => setPasteOpen(false)}>Cancel</button><button type="button" className="seo-btn" disabled={!pasteText.trim() || busy} onClick={applyPastedText}>Apply to sections</button></div>
    </section></div>}
  </div>;
}
