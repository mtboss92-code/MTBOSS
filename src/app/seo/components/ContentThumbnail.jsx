'use client';

import { useState } from 'react';

export function normalizeContentImageUrl(value) {
  const url = String(value || '').trim();
  if (!url) return '';
  if (/^(?:https?:|data:image\/|blob:|\/)/i.test(url)) return url;
  if (url.startsWith('//')) return `https:${url}`;
  if (/^www\./i.test(url)) return `https://${url}`;
  return `/${url.replace(/^\.\/?/, '')}`;
}

export default function ContentThumbnail({ src, alt = '', className = '' }) {
  const imageUrl = normalizeContentImageUrl(src);
  const [failedUrl, setFailedUrl] = useState('');

  if (!imageUrl || failedUrl === imageUrl) {
    return <div className={`cms-thumb cms-thumb-fallback ${className}`.trim()} aria-label="No image available"><span aria-hidden="true">▧</span><small>No image</small></div>;
  }

  // Remote sources are dynamic CMS data, so a native image is used with a reliable error fallback.
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={`cms-thumb ${className}`.trim()} src={imageUrl} alt={alt} loading="lazy" decoding="async" onError={() => setFailedUrl(imageUrl)} />;
}
