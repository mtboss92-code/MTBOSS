'use client';

import { useEffect, useState } from 'react';

export default function OrderWhatsAppButton({ fallbackUrl }) {
  const [url, setUrl] = useState(fallbackUrl || '');

  useEffect(() => {
    let saved = '';
    let shouldOpen = false;
    try {
      saved = sessionStorage.getItem('mtboss-order-whatsapp') || '';
      shouldOpen = sessionStorage.getItem('mtboss-wa-needs-open') === '1';
      sessionStorage.removeItem('mtboss-wa-needs-open');
    } catch {
      saved = '';
    }
    if (saved) setUrl(saved);
    if (shouldOpen && saved) {
      window.open(saved, 'mtboss_companion');
    }
  }, []);

  if (!url) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="px-5 py-3 bg-[#25D366] text-black text-xs font-black uppercase tracking-wider"
    >
      Open WhatsApp
    </a>
  );
}
