'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import SeoLandingPageTemplate from '@/app/components/seo-pages/SeoLandingPageTemplate';
import Navbar from '@/app/components/layout/Navbar';
import Footer from '@/app/components/layout/Footer';
import { normalizePage } from './seoPageShared';

const DEVICES = [
  { key: 'desktop', label: 'Desktop', width: '100%' },
  { key: 'tablet', label: 'Tablet', width: 820 },
  { key: 'mobile', label: 'Mobile', width: 390 },
];

export default function SeoPageLivePreview({ page, onClose }) {
  const [device, setDevice] = useState('desktop');
  const current = DEVICES.find((d) => d.key === device) || DEVICES[0];
  const data = normalizePage(page);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const handleClose = useCallback(() => {
    if (typeof window !== 'undefined' && window.history.state?.seoLivePreview) {
      window.history.back();
    } else {
      onCloseRef.current?.();
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && !window.history.state?.seoLivePreview) {
      window.history.pushState({ ...(window.history.state || {}), seoLivePreview: true }, '', window.location.href);
    }
    const onPopState = () => onCloseRef.current?.();
    const onKey = (e) => { if (e.key === 'Escape') handleClose(); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('popstate', onPopState);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [handleClose]);

  return <div role="dialog" aria-modal="true" aria-label="Live preview" style={{ position: 'fixed', inset: 0, zIndex: 3000, background: '#0b1629', display: 'flex', flexDirection: 'column' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', background: '#fff', borderBottom: '1px solid #dbe6fb', flexWrap: 'wrap' }}>
      <button type="button" className="seo-btn secondary" onClick={handleClose}>← Back to Editor</button>
      <strong style={{ color: '#0b1629' }}>Live Preview</strong>
      <span className="seo-muted" style={{ flex: 1, minWidth: 120 }}>/{data.slug || 'your-slug'}</span>
      <div className="cms-tabs" style={{ margin: 0 }}>
        {DEVICES.map((d) => <button key={d.key} type="button" className={device === d.key ? 'on' : ''} onClick={() => setDevice(d.key)}>{d.label}</button>)}
      </div>
      <button type="button" className="seo-btn secondary" onClick={handleClose}>Close ✕</button>
    </div>
    <div style={{ flex: 1, overflow: 'auto', padding: current.key === 'desktop' ? 0 : 20, display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
      <div style={{ width: current.width, maxWidth: '100%', background: '#fff', minHeight: '100%', borderRadius: current.key === 'desktop' ? 0 : 18, border: current.key === 'desktop' ? 0 : '8px solid #1d2b45', overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,.45)' }}>
        <Navbar />
        <SeoLandingPageTemplate page={data} embedded />
        <Footer />
      </div>
    </div>
  </div>;
}
