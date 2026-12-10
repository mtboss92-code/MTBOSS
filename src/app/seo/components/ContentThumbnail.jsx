'use client';

import { useState } from 'react';
import { DEFAULT_SEO_IMAGE } from '@/lib/seo-landing-page';

export function normalizeContentImageUrl(value) {
  const url = String(value || '').trim();
  if (!url) return '';
  if (/^(?:https?:|data:image\/|blob:|\/)/i.test(url)) return url;
  if (url.startsWith('//')) return `https:${url}`;
  if (/^www\./i.test(url)) return `https://${url}`;
  return `/${url.replace(/^\.\/?/, '')}`;
}

export default function ContentThumbnail({ src, alt = '', className = '' }) {
  const imageUrl = normalizeContentImageUrl(src || DEFAULT_SEO_IMAGE);
  const [failedUrl, setFailedUrl] = useState('');

  if (!imageUrl) {
    return <div className={`cms-thumb cms-thumb-fallback ${className}`.trim()} aria-label="No image available"><span aria-hidden="true">▧</span><small>No image</small></div>;
  }

  // Remote sources are dynamic CMS data, so a native image is used with a reliable error fallback.
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={`cms-thumb ${className}`.trim()} src={failedUrl === imageUrl ? DEFAULT_SEO_IMAGE : imageUrl} alt={alt} loading="lazy" decoding="async" onError={(event) => { if (event.currentTarget.src !== DEFAULT_SEO_IMAGE) setFailedUrl(imageUrl); }} />;
}
