'use client';

import { useEffect, useState } from 'react';
import { Download, FileSpreadsheet, Trash2, X } from 'lucide-react';

function inputDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function dateOffset(days) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - days);
  return inputDate(date);
}

export default function ExportContentModal({ type, createdBy, onClose }) {
  const label = type === 'blog' ? 'Blogs' : 'SEO Pages';
  const [fromDate, setFromDate] = useState(() => dateOffset(7));
  const [toDate, setToDate] = useState(() => dateOffset(0));
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (event) => { if (event.key === 'Escape') onClose(); };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  function setRange(days) {
    setFromDate(dateOffset(days));
    setToDate(dateOffset(0));
    setError('');
  }

  function download() {
    if (fromDate && toDate && fromDate > toDate) {
      setError('From date cannot be later than To date.');
      return;
    }
    const params = new URLSearchParams({ type, format: 'csv' });
    if (type === 'seo') params.set('entity', 'PAGE');
    if (type === 'seo' && createdBy) params.set('createdBy', createdBy);
    if (fromDate) params.set('fromDate', fromDate);
    if (toDate) params.set('toDate', toDate);
    const anchor = document.createElement('a');
    anchor.href = `/api/seo/exports?${params}`;
    anchor.download = '';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    onClose();
  }

  return <div className="export-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="export-modal" role="dialog" aria-modal="true" aria-labelledby={`export-${type}-title`}>
      <header className="export-modal-head">
        <div className="export-modal-title"><FileSpreadsheet aria-hidden="true" /><h2 id={`export-${type}-title`}>Export {label} Sheet</h2></div>
        <button type="button" className="export-modal-close" title="Close" aria-label="Close export dialog" onClick={onClose}><X aria-hidden="true" /></button>
      </header>

      <div className="export-modal-body">
        <p className="export-modal-description">Download a CSV spreadsheet containing exclusively <strong>Title and URL.</strong> Filter by creation date or leave both dates blank to export all {label.toLowerCase()}.</p>
        <div className="export-date-grid">
          <label>From Date (Start):<input type="date" value={fromDate} max={toDate || undefined} onChange={(event) => { setFromDate(event.target.value); setError(''); }} /></label>
          <label>To Date (End):<input type="date" value={toDate} min={fromDate || undefined} onChange={(event) => { setToDate(event.target.value); setError(''); }} /></label>
        </div>
        <div className="export-quick-ranges">
          <button type="button" onClick={() => setRange(0)}>Today</button>
          <button type="button" onClick={() => setRange(7)}>Last 7 Days</button>
          <button type="button" onClick={() => setRange(30)}>Last 30 Days</button>
          <button type="button" className="clear" onClick={() => { setFromDate(''); setToDate(''); setError(''); }}><Trash2 aria-hidden="true" />Clear Dates (All {label})</button>
        </div>
        {error && <p className="export-modal-error" role="alert">{error}</p>}
      </div>

      <footer className="export-modal-foot">
        <button type="button" className="export-cancel" onClick={onClose}>Cancel</button>
        <button type="button" className="export-download" onClick={download}><Download aria-hidden="true" />Download CSV Sheet</button>
      </footer>
    </section>
  </div>;
}
