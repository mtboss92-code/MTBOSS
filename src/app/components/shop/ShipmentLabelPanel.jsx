'use client';
import DispatchSettings from './DispatchSettings';
import { useRef,useState } from 'react';

export default function ShipmentLabelPanel({ order, dark }) {
  const frame = useRef(null);
  const [pendingPdf, setPendingPdf] = useState(null);
  const [delivery,setDelivery] = useState('courier');
  const [open, setOpen] = useState(false);
  const [shipments, setShipments] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [courier, setCourier] = useState('');
  const savedPin = String(order.delivery_address || '').match(/\b[1-9]\d{5}\b/)?.[0] || '';
  const [pin, setPin] = useState(savedPin);
  const [awb, setAwb] = useState('');
  const [parcel, setParcel] = useState(1);
  const [total, setTotal] = useState(1);
  const [format, setFormat] = useState('thermal');
  const [preview, setPreview] = useState('');
  const base = `/api/admin/orders/${order.id}/shipments`;
  const headers = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || localStorage.getItem('admin-token') || ''}` });
  async function request(method, body) {
    if(method !== 'GET') setPreview('');
    setBusy(true); setError('');
    try {
      const res = await fetch(base, { method, headers: headers(), ...(body ? { body: JSON.stringify(body) } : {}) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (method === 'GET') setShipments(data.shipments);
      else { const next = await fetch(base, { headers: headers() }); const list = await next.json(); if (!next.ok) throw new Error(list.error || 'Could not refresh shipments'); setShipments(list.shipments); }
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  async function pdf(shipment, download = false) {
    setBusy(true); setError('');
    try {
      const res = await fetch(`${base}/${shipment.id}/pdf?format=${format}`, { headers: headers() });
      if (res.status === 422) {
        setPendingPdf({ shipment, download });
        return;
      }
      if (!res.ok) throw new Error((await res.json()).error || 'Unable to load label PDF');
      const url = URL.createObjectURL(await res.blob());
      if (download) { const a = document.createElement('a'); a.href = url; a.download = `shipment-${shipment.id}-${format}.pdf`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 30000); }
      else { if (preview) URL.revokeObjectURL(preview); setPreview(url); }
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  const button = { padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 6, background: dark ? '#0f172a' : '#fff', color: dark ? '#f8fafc' : '#111827', cursor: 'pointer' };
  if (order.type !== 'shop_order') return null;
  return <div className="shipment-controls">
    <button style={button} onClick={() => { setOpen(!open); if (!open) request('GET'); }}>Shipping Labels / Dispatch</button>
    {open && <section style={{ padding: 16, background: dark ? '#1e293b' : '#f8fafc', color: dark ? '#f8fafc' : '#111827', border: '1px solid #cbd5e1', borderRadius: 8, marginTop: 12 }}>
      <h3 style={{ marginBottom: 12, fontWeight: 800 }}>Parcel dispatch</h3>
      <DispatchSettings headers={headers} button={button} needsSender={Boolean(pendingPdf)} onSaved={() => {
        setError('');
        if (pendingPdf) {
          setPendingPdf(null);
          pdf(pendingPdf.shipment, pendingPdf.download);
        }
      }} />
      {error && <p role="alert" style={{ color: '#b91c1c' }}>{error}</p>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
        <label>Delivery PIN code *
          <input style={button} value={pin} readOnly={Boolean(savedPin)} inputMode="numeric" maxLength={6}
            placeholder="6-digit delivery PIN" onChange={e => setPin(e.target.value.replace(/[^0-9]/g, ''))} />
        </label>
        <label>Delivery type<select style={button} value={delivery} onChange={e=>setDelivery(e.target.value)}><option value="courier">Third-party courier</option><option value="self">Self delivery</option></select></label>
        <label>Courier<input disabled={delivery === 'self'} style={button} value={courier} onChange={e => setCourier(e.target.value)} placeholder="Courier name" /></label>
        <label>AWB<input style={button} value={awb} onChange={e => setAwb(e.target.value)} placeholder="Official AWB (if available)" /></label>
        <label>Package<input style={{ ...button, width: 65 }} type="number" min="1" max="100" value={parcel} onChange={e => setParcel(Number(e.target.value))} /></label>
        <label>Total packages<input style={{ ...button, width: 65 }} type="number" min="1" max="100" value={total} onChange={e => setTotal(Number(e.target.value))} /></label>
        <select style={button} aria-label="Label size" value={format} onChange={e => {setFormat(e.target.value); setPreview('');}}><option value="thermal">4 × 6 inch</option><option value="a4">A4</option></select>
        <button disabled={busy} style={button} onClick={() => {
          if (!/^[1-9]\d{5}$/.test(pin)) {
            setError('Enter the six-digit delivery PIN code.');
            return;
          }
          request('POST', { delivery_type: delivery, pin_code: pin, courier_name: delivery === 'self' ? null : courier, courier_awb: delivery === 'self' ? null : awb, package_number: parcel, total_packages: total });
        }}>Generate Shipping Label</button>
      </div>
      {shipments.map(s => <div key={s.id} style={{ padding: '12px 0', borderTop: '1px solid #cbd5e1' }}>
        <p>Shipment #{s.id} · Package {s.package_number}/{s.total_packages} · {s.status.replace(/_/g, ' ')}</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
          <button disabled={busy} style={button} onClick={() => pdf(s)}>Preview / Reprint Label</button>
          <button disabled={busy} style={button} onClick={() => pdf(s, true)}>Download Label PDF</button>
          {['packed', 'dispatched', 'in_transit', 'out_for_delivery', 'delivered', 'cancelled', 'returned'].map(status => <button key={status} disabled={busy || s.status === status} style={button} onClick={() => request('PATCH', { shipment_id: s.id, status, courier_name: courier || s.courier_name, courier_awb: awb || s.courier_awb })}>Mark {status.replace(/_/g, ' ')}</button>)}
        </div>
      </div>)}
      {preview && <div style={{ marginTop: 16 }}><p>Use the PDF viewer’s Print control. Select actual size (100%) for thermal printing.</p><button style={button} onClick={()=>frame.current?.contentWindow?.print()}>Print Shipping Label</button><iframe ref={frame} title="Shipping label preview" src={preview} style={{ width: '100%', height: 600, border: '1px solid #cbd5e1' }} /></div>}
    </section>}
    <style>{`.shipment-controls label { display: grid; gap: 4px; } @media print { .shipment-controls { display: none !important; } }`}</style>
  </div>;
}
