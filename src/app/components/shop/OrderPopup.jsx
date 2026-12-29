'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export function OrderPopup({ title, onClose, children, mode = 'details' }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    dialog.showModal();
    return () => { dialog.close(); if (previous?.isConnected) previous.focus(); };
  }, []);
  return createPortal(
    <dialog ref={ref} className={`material-orders-panel mo-order-popup mo-popup-${mode}`} aria-label={title}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) {
        const rect = ref.current.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
      } }}>
      <header className="mo-popup-header"><h2>{title}</h2><button type="button" className="mo-action" onClick={onClose} autoFocus aria-label="Close order popup">Close</button></header>
      <div className="mo-popup-body">{children}</div>
    </dialog>, document.body);
}

export function OrderInvoicePreview({ order, token }) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let objectUrl;
    fetch(`/api/orders/${order.id}/invoice/pdf?type=shop_order`, {
      headers: { Authorization: `Bearer ${token}` }, signal: controller.signal,
    }).then(async response => {
      if (!response.ok) throw new Error('Invoice could not be loaded. Please try again.');
      const blob = await response.blob();
      if (controller.signal.aborted) return;
      objectUrl = URL.createObjectURL(blob); setUrl(objectUrl);
    }).catch(err => { if (!controller.signal.aborted) setError(err.message); });
    return () => { controller.abort(); if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [order.id, token, retry]);
  if (error) return <div className="p-5"><p role="alert">{error}</p><button type="button" className="mo-action" onClick={() => { setError(''); setRetry(value => value + 1); }}>Retry</button></div>;
  if (!url) return <p role="status" className="p-5">Loading invoice...</p>;
  return <div className="p-4">
    <div className="mb-4 flex flex-wrap gap-3"><a className="mo-action" href={url} download={`invoice-${order.order_reference || order.id}.pdf`}>Download PDF</a><a className="mo-action" href={url} target="_blank" rel="noreferrer">Open PDF / Print</a></div>
    <object data={url} type="application/pdf" className="mo-invoice-preview" aria-label="Tax invoice preview"><p>Your browser cannot preview this PDF. Use Download PDF or Open PDF above.</p></object>
  </div>;
}
