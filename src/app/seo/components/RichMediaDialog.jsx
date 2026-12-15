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
  const [align, setAlign] = useState(editor.getAttributes('paragraph').textAlign || 'left');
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
      const properties = { src: target, alt: text, width: Number(width) || null, height: Number(height) || null };
      if (editor.isActive('image')) chain.updateAttributes('image', properties);
      else chain.setImage(properties);
      chain.setTextAlign(align);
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
    <h3>{image ? 'Image' : 'Link'}</h3>
    <label>URL<input autoFocus value={url} onChange={event => setUrl(event.target.value)} /></label>
    <label>{image ? 'Alt text' : 'Replacement text (optional)'}<input value={text} onChange={event => setText(event.target.value)} /></label>
    {image ? <>
      <label>Upload image<input type="file" accept="image/*" disabled={progress !== null} onChange={event => upload(event.target.files[0])} /></label>
      {progress !== null && <progress value={progress} max="100" aria-label="Uploading image" />}
      <div className="content-builder-table-fields">
        <label>Width (px)<input type="number" min="1" value={width} onChange={event => setWidth(event.target.value)} /></label>
        <label>Height (px)<input type="number" min="1" value={height} onChange={event => setHeight(event.target.value)} /></label>
      </div>
      <label>Alignment<select value={align} onChange={event => setAlign(event.target.value)}>
        {['left', 'center', 'right'].map(value => <option key={value}>{value}</option>)}</select></label>
    </> : <label><input type="checkbox" checked={blank} onChange={event => setBlank(event.target.checked)} /> Open in a new tab</label>}
    {error && <p role="alert">{error}</p>}
    <div className="content-builder-modal-actions">
      {!image && editor.isActive('link') && <button type="button" onClick={() => {
        editor.chain().focus().extendMarkRange('link').unsetLink().run(); close();
      }}>Remove link</button>}
      <button type="button" onClick={close}>Cancel</button>
      <button type="button" disabled={progress !== null} onClick={apply}>Apply</button>
    </div>
  </dialog>;
}
