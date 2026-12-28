'use client';

import { useCallback, useEffect, useState } from 'react';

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

  const card = { padding: '16px', border: '1px solid #64748b', borderRadius: 10, background: isDarkMode ? '#1e293b' : '#fff', color: isDarkMode ? '#f8fafc' : '#0f172a' };
  const input = { padding: '9px', border: '1px solid #94a3b8', borderRadius: 6, background: isDarkMode ? '#0f172a' : '#fff', color: isDarkMode ? '#fff' : '#0f172a' };
  return <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,340px),1fr))', gap: 14 }}>
    <div style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}><h2>Return requests</h2><select aria-label="Return status" value={status} onChange={e => { setStatus(e.target.value); setPage(1); setSelected(null); }} style={input}><option value="active">Active</option><option value="all">All</option>{['REQUESTED','APPROVED','PICKED_UP','INSPECTED','PROCESSING','COMPLETED','REJECTED'].map(value => <option key={value}>{value}</option>)}</select></div>
      {error && <p role="alert" style={{ color: '#ef4444' }}>{error}</p>}
      {returns.length === 0 && <p>No return requests in this view.</p>}
      {returns.map(item => <button key={item.id} type="button" onClick={() => { setSelected(item); setNote(''); setError(''); }} style={{ ...input, display: 'block', width: '100%', textAlign: 'left', marginTop: 8, cursor: 'pointer' }}><strong>{item.order_reference}</strong> · {item.customer_name}<br />{item.product_name} · {item.status}<br /><small>{item.reason}</small></button>)}
      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}><button style={input} disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} of {Math.max(1, Math.ceil(total / 20))}</span><button style={input} disabled={page * 20 >= total} onClick={() => setPage(page + 1)}>Next</button></div>
    </div>
    {selected && <div style={card}><h2>{selected.order_reference} · {selected.status}</h2><p><strong>Reason</strong> {selected.reason}</p><p>{selected.description}</p><p><strong>Requested action</strong> {selected.action_type} · {selected.refund_preference}</p><p><strong>Product</strong> {selected.product_name} · {selected.quantity_text}</p><p><strong>Payment</strong> {selected.payment_method} · {selected.payment_status} · Collected ₹{Number(selected.amount_received || 0).toFixed(2)}</p><p><strong>Order total</strong> ₹{Number(selected.grand_total || 0).toFixed(2)} · <strong>Requested refund</strong> ₹{Number(selected.refund_amount || 0).toFixed(2)}</p><p><strong>Customer</strong> {selected.customer_name} · {selected.customer_phone}</p>{selected.upi_id && <p><strong>UPI</strong> {selected.upi_id}</p>}{selected.admin_notes && <p><strong>Review notes</strong> {selected.admin_notes}</p>}
      <div>{(selected.proof_images || []).map((url, i) => <a key={i} href={url} target="_blank" rel="noreferrer" style={{ marginRight: 10 }}>Proof photo {i + 1}</a>)}</div>
      <label style={{ display: 'block', marginTop: 12 }}>Pickup date <input type="date" style={input} value={pickupDate} onChange={e => setPickupDate(e.target.value)} /></label>
      <label style={{ display: 'block', marginTop: 12 }}>Review note <textarea style={{ ...input, display: 'block', width: '100%' }} value={note} onChange={e => setNote(e.target.value)} /></label>
      {selected.refund_status === 'PENDING_MANUAL' && <p>Manual refund pending. Confirm the payment in your payment system before marking it processed.</p>}
      {selected.action_type === 'REFUND' && selected.refund_preference !== 'WALLET' && <label style={{ display: 'block', marginTop: 12 }}>Refund transaction reference <input style={input} value={refundReference} onChange={e => setRefundReference(e.target.value)} /></label>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>{(actions[selected.status] || []).map(next => <button key={next} disabled={busy} onClick={() => update(next)} style={input}>{next.replaceAll('_', ' ')}</button>)}{selected.refund_status === 'PENDING_MANUAL' && <button disabled={busy} onClick={() => update('mark_refund_processed')} style={input}>Mark refund processed</button>}</div>
    </div>}
  </section>;
}
