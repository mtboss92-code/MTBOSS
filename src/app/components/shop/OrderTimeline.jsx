'use client';
import { orderTimeline } from '@/lib/material-order-query.mjs';
export default function OrderTimeline({ order }) {
  const { cancelled, stages } = orderTimeline(order);
  return <section className="mo-tracking" aria-label="Delivery tracking">
    <h3>Delivery tracking</h3>
    {cancelled && <p className="mo-cancelled">This order is {String(order.status).replaceAll('_', ' ')}. Delivery will not continue.</p>}
    <ol className="mo-timeline">{stages.filter(stage => !cancelled || stage.date).map((stage, index) => <li key={stage.label} className={`is-${stage.state}`} aria-current={stage.state === 'current' ? 'step' : undefined}>
      <span className="mo-stage-dot">{stage.state === 'done' ? '\u2713' : index + 1}</span>
      <strong>{stage.label}</strong>
      <small>{stage.date ? new Date(stage.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : stage.state === 'pending' ? 'Pending' : 'Timestamp unavailable'}</small>
    </li>)}</ol>
  </section>;
}
