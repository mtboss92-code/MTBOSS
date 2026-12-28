'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { ArrowRight, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, CircleAlert, ClipboardCheck, Package, RotateCcw } from 'lucide-react';
import styles from './ReturnsManager.module.css';

const actions = {
  REQUESTED: ['APPROVED', 'REJECTED'],
  APPROVED: ['PICKED_UP', 'REJECTED'],
  PICKED_UP: ['INSPECTED'],
  INSPECTED: ['PROCESSING', 'REJECTED'],
  PROCESSING: ['COMPLETED'],
};

export default function ReturnsManager({ isDarkMode }) {
  const [returns, setReturns] = useState([]);
  const [status, setStatus] = useState('active');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [refundReference, setRefundReference] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const token = () => localStorage.getItem('token') || localStorage.getItem('admin-token') || '';
  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/returns?status=${status}&page=${page}`, { headers: { Authorization: `Bearer ${token()}` } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setReturns(data.returns);
      setTotal(data.total);
      setSelected(previous => previous ? data.returns.find((entry) => entry.id === previous.id) || null : null);
      setError('');
    } catch (err) { setError(err.message); }
  }, [status, page]);
  useEffect(() => { load(); }, [load]);

  async function update(next) {
    if (!selected) return;
    if (['REJECTED', 'INSPECTED', 'PROCESSING'].includes(next) && !note.trim()) {
      setError('Add a review note before this action.');
      return;
    }
    if (next === 'mark_refund_processed' && selected.action_type === 'REFUND' && selected.refund_preference !== 'WALLET' && !refundReference.trim()) {
      setError('Enter the actual refund transaction reference before completing the return.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/material-orders/${selected.order_id}/return`, {
        method: 'PATCH', headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next === 'mark_refund_processed' ? undefined : next, action: next === 'mark_refund_processed' ? next : undefined, admin_notes: note.trim(), refund_reference: refundReference.trim(), pickup_date: pickupDate || null }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setNote(''); setRefundReference(''); setError('');
      await load();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  const money = (value) => `?${Number(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const date = (value) => value ? new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '?';
  const nextActions = selected ? actions[selected.status] || [] : [];
  const images = Array.isArray(selected?.proof_images) ? selected.proof_images : [];

  return (
    <section className={`${styles.workspace} ${isDarkMode ? styles.dark : ''}`}>
      <div className={styles.queue}>
        <div className={styles.queueHeader}>
          <div>
            <span className={styles.eyebrow}>AFTER SALES</span>
            <h2>Return requests</h2>
            <p>{total} request{total === 1 ? '' : 's'} in this view</p>
          </div>
          <select aria-label="Filter return requests" value={status} onChange={event => { setStatus(event.target.value); setPage(1); setSelected(null); }}>
            <option value="active">Active requests</option>
            <option value="all">All requests</option>
            {['REQUESTED', 'APPROVED', 'PICKED_UP', 'INSPECTED', 'PROCESSING', 'COMPLETED', 'REJECTED'].map(value => <option key={value} value={value}>{value.replaceAll('_', ' ')}</option>)}
          </select>
        </div>
        {error && <div role="alert" className={styles.error}>{error}</div>}
        <div className={styles.queueList}>
          {returns.length === 0 && <div className={styles.empty}><RotateCcw size={28} /><strong>No return requests</strong><p>Requests matching this status will appear here.</p></div>}
          {returns.map(item => (
            <button key={item.id} type="button" className={`${styles.request} ${selected?.id === item.id ? styles.requestSelected : ''}`} onClick={() => { setSelected(item); setNote(''); setPickupDate(item.pickup_date?.slice(0, 10) || ''); setRefundReference(''); setError(''); }}>
              <span className={styles.requestTop}><strong>{item.order_reference}</strong><span className={styles.status}>{item.status.replaceAll('_', ' ')}</span></span>
              <span className={styles.requestName}>{item.customer_name || 'Customer'}</span>
              <span className={styles.requestProduct}><Package size={15} /> {item.product_name || 'Product'} ? {item.quantity_text || '1 item'}</span>
              <span className={styles.requestBottom}>{item.reason}<ArrowRight size={16} /></span>
            </button>
          ))}
        </div>
        {total > 20 && <div className={styles.pager}><button disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Previous page"><ChevronLeft size={18} /></button><span>Page {page} of {Math.ceil(total / 20)}</span><button disabled={page * 20 >= total} onClick={() => setPage(page + 1)} aria-label="Next page"><ChevronRight size={18} /></button></div>}
      </div>

      <div className={styles.detail}>
        {!selected ? <div className={styles.selectPrompt}><ClipboardCheck size={36} /><h2>Select a return request</h2><p>Review the customer reason, evidence and payment before taking action.</p></div> : <>
          <div className={styles.detailHeader}><div><span className={styles.eyebrow}>RETURN #{selected.id}</span><h2>{selected.order_reference}</h2><p><CalendarDays size={15} /> Requested {date(selected.created_at)}</p></div><span className={styles.status}>{selected.status.replaceAll('_', ' ')}</span></div>
          <div className={styles.detailBody}>
            <div className={styles.summaryStrip}>
              <div><small>Customer</small><strong>{selected.customer_name || 'Customer'}</strong><span>{selected.customer_phone || 'No phone'}</span></div>
              <div><small>Requested resolution</small><strong>{selected.action_type}</strong><span>{selected.action_type === 'REFUND' ? `${selected.refund_preference || 'Payment method'} refund` : 'Replacement'}</span></div>
              <div><small>Order amount</small><strong>{money(selected.grand_total)}</strong><span>Refund requested {money(selected.refund_amount)}</span></div>
            </div>
            <section className={styles.section}><h3><Package size={18} /> Product and reason</h3><div className={styles.productRow}><div><strong>{selected.product_name || 'Product'}</strong><p>{selected.quantity_text || '1 item'}</p></div><span>{selected.order_status}</span></div><div className={styles.reason}><small>RETURN REASON</small><strong>{selected.reason}</strong>{selected.description && <p>{selected.description}</p>}</div></section>
            <section className={styles.section}><h3><ClipboardCheck size={18} /> Proof photos <span className={styles.count}>{images.length}</span></h3>{images.length ? <div className={styles.proofs}>{images.map((url, index) => <a key={index} href={url} target="_blank" rel="noreferrer" aria-label={`Open proof photo ${index + 1}`}><Image unoptimized src={url} alt={`Return proof ${index + 1}`} width={110} height={90} /></a>)}</div> : <p className={styles.muted}>No proof photo was attached.</p>}</section>
            <section className={styles.section}><h3><CircleAlert size={18} /> Payment review</h3><div className={styles.facts}><div><span>Payment method</span><strong>{selected.payment_method || 'Unknown'}</strong></div><div><span>Payment status</span><strong>{selected.payment_status || 'Unknown'}</strong></div><div><span>Recorded collection</span><strong>{money(selected.amount_received)}</strong></div><div><span>Refund status</span><strong>{selected.refund_status || 'None'}</strong></div>{selected.upi_id && <div><span>Customer UPI</span><strong>{selected.upi_id}</strong></div>}</div>{selected.payment_method === 'COD' && Number(selected.amount_received || 0) <= 0 && <div className={styles.notice}>Confirm whether cash was collected before completing a refund.</div>}</section>
            {selected.admin_notes && <section className={styles.section}><h3>Previous review note</h3><p>{selected.admin_notes}</p></section>}
            {(nextActions.length > 0 || selected.refund_status === 'PENDING_MANUAL') && <section className={styles.review}><h3>Review and update</h3><div className={styles.fields}><label>Pickup date<input type="date" value={pickupDate} onChange={event => setPickupDate(event.target.value)} /></label><label>Review note<textarea rows={3} value={note} onChange={event => setNote(event.target.value)} placeholder="Record inspection findings or decision reason" /></label>{selected.refund_status === 'PENDING_MANUAL' && <label>Refund transaction reference<input value={refundReference} onChange={event => setRefundReference(event.target.value)} placeholder="Reference from your payment system" /></label>}</div>{selected.refund_status === 'PENDING_MANUAL' && <p className={styles.muted}>Confirm payment in your payment system before marking the manual refund processed.</p>}<div className={styles.actions}>{nextActions.map(next => <button key={next} disabled={busy} className={next === 'REJECTED' ? styles.reject : styles.primary} onClick={() => update(next)}>{next === 'APPROVED' ? 'Approve request' : next === 'REJECTED' ? 'Reject request' : next === 'PICKED_UP' ? 'Mark picked up' : next === 'INSPECTED' ? 'Mark inspected' : next === 'PROCESSING' ? 'Start processing' : 'Complete return'}</button>)}{selected.refund_status === 'PENDING_MANUAL' && <button disabled={busy} className={styles.primary} onClick={() => update('mark_refund_processed')}><CheckCircle2 size={16} /> Mark refund processed</button>}</div></section>}
          </div>
        </>}
      </div>
    </section>
  );
}
