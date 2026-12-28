'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Clock3, PackageCheck, Truck } from 'lucide-react';

const LABELS = { label_created: 'Shipping label created', packed: 'Packed', dispatched: 'Dispatched', in_transit: 'In transit', out_for_delivery: 'Out for delivery', delivered: 'Delivered', cancelled: 'Cancelled', returned: 'Returned' };
function dateText(value) { return value ? new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : ''; }

export default function TrackShipmentPage({ params }) {
  const [token, setToken] = useState('');
  const [shipment, setShipment] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => { Promise.resolve(params).then((p) => setToken(p.token)); }, [params]);
  useEffect(() => {
    if (!token) return;
    fetch(`/api/tracking/${encodeURIComponent(token)}`).then(async (res) => {
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Tracking link not found');
      setShipment(data.shipment);
    }).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, [token]);
  return <main style={{ minHeight: '100vh', background: '#f3f4f6', padding: '36px 16px', color: '#111827', fontFamily: 'Arial, sans-serif' }}>
    <section style={{ maxWidth: 680, margin: '0 auto', background: '#fff', border: '1px solid #d1d5db', borderRadius: 12, padding: '28px 32px', boxShadow: '0 12px 40px #0000000d' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #111827', paddingBottom: 18, gap: 16 }}><div><div style={{ fontWeight: 900, fontSize: 21 }}>MTBOSS</div><h1 style={{ margin: '5px 0 0', fontSize: 20 }}>Track your shipment</h1></div><PackageCheck size={32} /></header>
      {loading ? <p style={{ padding: 24 }}>Loading tracking details…</p> : error ? <p role="alert" style={{ padding: 24, color: '#b91c1c' }}>{error}</p> : <>
        <div style={{ padding: '20px 0', borderBottom: '1px solid #e5e7eb' }}><div><strong>Order:</strong> {shipment.reference}</div><div style={{ marginTop: 7 }}><strong>Shipment:</strong> {shipment.shipment_id} · Package {shipment.package_number}/{shipment.total_packages}</div><div style={{ marginTop: 7, fontWeight: 800, textTransform: 'capitalize' }}>Status: {LABELS[shipment.status] || shipment.status.replace(/_/g, ' ')}</div>{shipment.courier_name && <div style={{ marginTop: 7 }}>Courier: {shipment.courier_name}{shipment.courier_awb ? ` · AWB ${shipment.courier_awb}` : ''}</div>}</div>
        <div style={{ paddingTop: 20 }}>{shipment.timeline.map((event, i) => <div key={`${event.status}-${i}`} style={{ display: 'flex', gap: 14, padding: '0 0 21px' }}><div style={{ color: i === shipment.timeline.length - 1 ? '#15803d' : '#6b7280', marginTop: 2 }}>{i === shipment.timeline.length - 1 ? <CheckCircle2 size={20} /> : event.status === 'dispatched' || event.status === 'in_transit' ? <Truck size={20} /> : <Clock3 size={20} />}</div><div><div style={{ textTransform: 'capitalize', fontWeight: 750 }}>{event.title}</div><div style={{ color: '#6b7280', fontSize: 13, marginTop: 3 }}>{dateText(event.at)}</div></div></div>)}</div>
      </>}
      <footer style={{ borderTop: '1px solid #e5e7eb', paddingTop: 15, color: '#6b7280', fontSize: 12 }}>This page shows shipment progress only. Customer address and contact details remain private. <Link href="/" style={{ color: '#111827', fontWeight: 700 }}>MTBOSS Home</Link></footer>
    </section>
  </main>;
}
