'use client';

import { useEffect, useRef, useState } from 'react';
import axios from 'axios';

function allowedUrl(value, image) {
  if (!value.trim()) return false;
  try {
    const url = new URL(value, window.location.origin);
    return (image ? ['https:', 'http:'] : ['https:', 'http:', 'tel:', 'mailto:']).includes(url.protocol);
  } catch { return false; }
}

export function MediaDialog({ kind, editor, close }) {
  const image = kind === 'image';
  const attrs = editor.getAttributes(kind);
  const [url, setUrl] = useState(attrs.src || attrs.href || '');
  const [text, setText] = useState(image ? attrs.alt || '' : '');
  const [blank, setBlank] = useState(attrs.target === '_blank');
  const [width, setWidth] = useState(attrs.width || '');
  const [height, setHeight] = useState(attrs.height || '');
  const [align, setAlign] = useState(attrs['data-align'] || editor.getAttributes('paragraph').textAlign || 'left');
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');
  const dialog = useRef(null);
  useEffect(() => { dialog.current.showModal(); }, []);

  async function upload(file) {
    if (!file) return;
    setError('');
    const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
    if (!cloud || !preset) { setError('Image upload is unavailable. Enter an image URL.'); return; }
    const data = new FormData();
    data.append('file', file);
    data.append('upload_preset', preset);
    setProgress(0);
    try {
      const result = await axios.post(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, data, {
        onUploadProgress: ({ loaded, total }) => setProgress(total ? Math.round(100 * loaded / total) : 0),
      });
      setUrl(result.data.secure_url);
    } catch { setError('Upload failed. Retry or enter an image URL.'); }
    finally { setProgress(null); }
  }

  function apply() {
    const target = url.trim();
    if (!allowedUrl(target, image)) { setError('Enter a valid URL.'); return; }
    const chain = editor.chain().focus();
    if (image) {
      const properties = {
        src: target,
        alt: text,
        width: Number(width) || null,
        height: Number(height) || null,
        'data-align': align && align !== 'none' ? align : null,
      };
      if (editor.isActive('image')) {
        chain.updateAttributes('image', properties);
      } else {
        chain.insertContent([
          { type: 'image', attrs: properties },
          { type: 'text', text: ' ' },
        ]);
      }
      if (align === 'center') chain.setTextAlign('center');
      else chain.setTextAlign('left');
    } else {
      if (editor.isActive('link')) chain.extendMarkRange('link');
      const link = { href: target, target: blank ? '_blank' : '_self', rel: 'noopener noreferrer' };
      if (text || (editor.state.selection.empty && !editor.isActive('link'))) {
        chain.insertContent({ type: 'text', text: text || target, marks: [{ type: 'link', attrs: link }] });
      } else chain.setLink(link);
    }
    chain.run();
    close();
  }

  return <dialog ref={dialog} aria-label={image ? 'Insert or edit image' : 'Insert or edit link'}
    className="content-builder-table-modal content-media-dialog" onCancel={close}>
    <button type="button" className="content-builder-modal-close" aria-label="Close dialog" onClick={close}>×</button>
    <h3>{image ? 'Insert or Edit Image' : 'Insert or Edit Link'}</h3>
    <p>{image ? 'Paste an image URL below or upload an image file directly.' : 'Enter the destination URL and optional link text.'}</p>

    <label className="content-media-field">
      <span>{image ? 'Image URL *' : 'Link URL *'}</span>
      <input
        autoFocus
        className="seo-input"
        placeholder={image ? 'https://www.mtboss.in/images/example.jpg' : 'https://www.mtboss.in/... or /path'}
        value={url}
        onChange={(event) => { setUrl(event.target.value); setError(''); }}
      />
    </label>

    <label className="content-media-field">
      <span>{image ? 'Alt text (for SEO & accessibility)' : 'Display text (optional)'}</span>
      <input
        className="seo-input"
        placeholder={image ? 'Describe what is shown in the image' : 'Click here'}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
    </label>

    {image ? <>
      <div className="content-media-upload-row">
        <label className="content-media-upload-box">
          <span>Upload image from device</span>
          <input type="file" accept="image/*" disabled={progress !== null} onChange={(event) => upload(event.target.files[0])} />
          <small>{progress !== null ? `Uploading ${progress}%…` : 'JPG, PNG, WEBP supported'}</small>
        </label>
        {allowedUrl(url, true) && (
          <div className="content-media-preview">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url.trim()} alt={text || 'Image preview'} />
          </div>
        )}
      </div>
      {progress !== null && <progress className="content-media-progress" value={progress} max="100" aria-label="Uploading image" />}
      <div className="content-builder-table-fields content-media-dims">
        <label>Width (px)<input type="number" min="1" placeholder="Auto" value={width} onChange={(event) => setWidth(event.target.value)} /></label>
        <label>Height (px)<input type="number" min="1" placeholder="Auto" value={height} onChange={(event) => setHeight(event.target.value)} /></label>
        <label>Alignment
          <select className="seo-select" value={align} onChange={(event) => setAlign(event.target.value)}>
            <option value="left">Left (Text wraps on right)</option>
            <option value="right">Right (Text wraps on left)</option>
            <option value="center">Center (Centered block)</option>
            <option value="none">Default (Inline / Full line)</option>
          </select>
        </label>
      </div>
    </> : (
      <label className="content-media-check">
        <input type="checkbox" checked={blank} onChange={(event) => setBlank(event.target.checked)} />
        <span>Open link in a new tab</span>
      </label>
    )}

    {error && <p className="content-media-error" role="alert">{error}</p>}
    <div className="content-builder-modal-actions">
      {!image && editor.isActive('link') && <button type="button" onClick={() => {
        editor.chain().focus().extendMarkRange('link').unsetLink().run(); close();
      }}>Remove link</button>}
      <button type="button" onClick={close}>Cancel</button>
      <button type="button" className="primary" disabled={progress !== null} onClick={apply}>{image ? 'Insert Image' : 'Apply Link'}</button>
    </div>
  </dialog>;
}
