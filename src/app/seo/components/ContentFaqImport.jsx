'use client';
import { useEffect, useRef, useState } from 'react';

export default function ContentFaqImport({ page, revision, onApply, onRollback, canRollback, disabled, onBusyChange, placement = 'content' }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [mode, setMode] = useState('both');
  const [menuOpen, setMenuOpen] = useState(false);
  const [pickerMode, setPickerMode] = useState('both');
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
      const fields = pickerMode === 'both' ? ['contentSections', 'faqs'] : [pickerMode];
      const patch = Object.fromEntries(fields.filter(key => result.data[key]?.length).map(key => [key, result.data[key]]));
      if (!Object.keys(patch).length) throw Error('No content found for the selected import option.');
      onApply(patch, []);
      const path = page.externalId?.startsWith('hardcoded:/') ? page.externalId.slice(10) : '/' + page.slug;
      const mismatch = (result.reference?.['page id'] && result.reference['page id'] !== String(page.id)) ||
        (result.reference?.['public path'] && result.reference['public path'] !== path);
      setMessage('Sections updated. Review and click Publish.' +
        (mismatch ? ' The document references another page; changes were applied to ' + path + '.' : '') +
        (result.warnings?.length ? ' ' + result.warnings.join(' ') : ''));
      requestAnimationFrame(() => document.getElementById('seo-content-sections-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } catch (err) { setError(err.message); }
    finally { working(false); }
  }

  async function download() {
    working(true); setError('');
    try {
      const response = await fetch('/api/seo/pages/' + page.id + '/content-download', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ revision, fields: ['contentSections', 'faqs'], content: { contentSections: page.contentSections, faqs: page.faqs } }),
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
    {isHeader ? <div className="seo-import-menu-wrap">
      <button type="button" className="seo-btn" disabled={busy || disabled} aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}>Content Import ▾</button>
      {menuOpen && <div className="seo-import-backdrop" onClick={() => setMenuOpen(false)}>
      <div className="seo-import-menu" role="menu" onClick={event => event.stopPropagation()}>
        <button type="button" role="menuitem" disabled={busy || disabled} onClick={download}>Download Current Content &amp; FAQs</button>
        <button type="button" role="menuitem" disabled={busy || disabled} onClick={() => {setPickerMode('both');input.current?.click();setMenuOpen(false);}}>Import Content &amp; FAQs</button>
        <button type="button" role="menuitem" disabled={busy || disabled} onClick={() => {setPickerMode('contentSections');input.current?.click();setMenuOpen(false);}}>Import Content Only</button>
        <button type="button" role="menuitem" disabled={busy || disabled} onClick={() => {setPickerMode('faqs');input.current?.click();setMenuOpen(false);}}>Import FAQs Only</button>
        {canRollback && <button type="button" role="menuitem" disabled={busy || disabled} onClick={() => {onRollback();setMenuOpen(false);}}>Restore previous published content</button>}
      </div></div>}
    </div> : <>
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
      <button type="button" className="seo-btn secondary" disabled={busy || disabled} onClick={download}>Download Current Content &amp; FAQs</button>
      <input ref={input} type="file" accept=".docx,.txt" hidden disabled={busy || disabled} onChange={importFile} />
      <button type="button" className="seo-btn" disabled={busy || disabled} onClick={() => { setMode('both'); input.current?.click(); }}>{busy ? 'Processing...' : 'Import Content & FAQs'}</button>
      <button type="button" className="seo-btn secondary" disabled={busy || disabled} onClick={() => { setMode('contentSections'); input.current?.click(); }}>Import Content Only</button>
      <button type="button" className="seo-btn secondary" disabled={busy || disabled} onClick={() => { setMode('faqs'); input.current?.click(); }}>Import FAQs Only</button>
      {canRollback && <button type="button" className="seo-btn secondary" disabled={busy || disabled} onClick={onRollback}>Restore previous published content</button>}
    </div>
    {message && <p role="status">{message}</p>}
    {error && <p role="alert">{error}</p>}
    </>}
  </div>;
}
