'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import '@/app/material-orders/material-orders.css';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { Package, ShoppingBag, Truck, CheckCircle2, RotateCcw, Download, Search } from 'lucide-react';
import OrderTimeline from './OrderTimeline';

const TOKEN_KEYS = {
  admin: 'token',
  user: 'token',
  supplier: 'supplier-token',
  vendor: 'vendor-token',
  franchise: 'franchise-token',
};

const STATUS_LABELS = {
  open: 'Order Placed',
  accepted: 'Accepted',
  confirmed: 'Confirmed',
  processing: 'Processing',
  packed: 'Packed',
  dispatched: 'Dispatched',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  fulfilled: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
};

const RETURN_STATUS_LABELS = {
  NONE: 'No return',
  REQUESTED: 'Return requested',
  APPROVED: 'Return approved',
  PICKED_UP: 'Picked up',
  INSPECTED: 'Inspected',
  PROCESSING: 'Refund / replacement processing',
  COMPLETED: 'Return completed',
  REJECTED: 'Return rejected',
};

const RETURN_REASONS = [
  'Damaged or broken material',
  'Wrong item / wrong specification delivered',
  'Shortage / quantity mismatch',
  'Defective or poor quality',
  'Packaging damaged in transit',
  'Change of mind (unused, sealed)',
  'Other',
];

const UPDATE_STATUSES = [
  'accepted',
  'confirmed',
  'processing',
  'packed',
  'dispatched',
  'out_for_delivery',
  'delivered',
  'cancelled',
];

const RETURN_NEXT_ACTIONS = {
  REQUESTED: [
    { status: 'APPROVED', label: 'Approve return' },
    { status: 'REJECTED', label: 'Reject return' },
  ],
  APPROVED: [
    { status: 'PICKED_UP', label: 'Mark picked up' },
    { status: 'REJECTED', label: 'Reject return' },
  ],
  PICKED_UP: [
    { status: 'INSPECTED', label: 'Mark inspected' },
  ],
  INSPECTED: [
    { status: 'PROCESSING', label: 'Start processing' },
    { status: 'REJECTED', label: 'Reject return' },
  ],
  PROCESSING: [
    { status: 'COMPLETED', label: 'Mark completed' },
  ],
};

const RETURN_FLOW_STEPS = [
  { key: 'REQUESTED', label: 'Requested' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'PICKED_UP', label: 'Picked up' },
  { key: 'INSPECTED', label: 'Inspected' },
  { key: 'PROCESSING', label: 'Processing' },
  { key: 'COMPLETED', label: 'Completed' },
];

const BUYER_CANCELABLE_STATUSES = [
  'open',
  'accepted',
  'confirmed',
  'processing',
  'packed',
];

const RETURN_WINDOW_DAYS = 7;

function formatDate(value, withTime = false) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-IN', withTime
    ? { dateStyle: 'medium', timeStyle: 'short' }
    : { dateStyle: 'medium' });
}

function statusTone(status) {
  if (['delivered', 'fulfilled'].includes(status)) return '#15803d';
  if (['cancelled', 'rejected', 'payment_failed'].includes(status)) return '#b91c1c';
  if (['open', 'processing', 'returned'].includes(status)) return '#c2410c';
  if (['dispatched', 'out_for_delivery'].includes(status)) return '#6d28d9';
  return '#1d4ed8';
}

function returnTone(status) {
  if (status === 'COMPLETED') return '#15803d';
  if (status === 'REJECTED') return '#b91c1c';
  if (status === 'APPROVED' || status === 'PICKED_UP') return '#1d4ed8';
  if (status === 'REQUESTED') return '#c2410c';
  return '#64748b';
}

function canCustomerRequestReturn(order) {
  if (!['delivered', 'fulfilled'].includes(order.status)) return false;
  const rs = order.return_status || 'NONE';
  if (['REQUESTED', 'APPROVED', 'PICKED_UP', 'INSPECTED', 'PROCESSING', 'COMPLETED'].includes(rs)) return false;
  const deliveredAt = order.fulfilled_at || order.updated_at || order.created_at;
  if (!deliveredAt) return true;
  const ageMs = Date.now() - new Date(deliveredAt).getTime();
  if (Number.isNaN(ageMs)) return true;
  return ageMs <= RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
}

function canCustomerCancel(order) {
  return BUYER_CANCELABLE_STATUSES.includes(order.status);
}

function parseReturnDetails(order) {
  const details = order.return_details;
  if (!details) return {};
  try {
    return typeof details === 'string' ? JSON.parse(details) : details;
  } catch {
    return {};
  }
}

function parseProofImages(order) {
  const images = parseReturnDetails(order)?.proof_images;
  return Array.isArray(images) ? images.filter(url => typeof url === 'string' && /^(?:https?:\/\/|\/(?!\/))/i.test(url)) : [];
}

function returnStepIndex(status) {
  if (status === 'REJECTED') return -1;
  const idx = RETURN_FLOW_STEPS.findIndex((step) => step.key === status);
  return idx;
}

export function OrderSummary({ summary, loading, filter, onFilter }) {
  return (
        <div className="mo-summary">
          {[["all", "Total Orders", "total", ShoppingBag], ["active", "Active Orders", "active", Truck], ["delivered", "Delivered Orders", "delivered", CheckCircle2], ["returns", "Return Requests", "returns", RotateCcw]].map(([key, label, field, Icon]) => (
            <button key={key} type="button" onClick={() => onFilter(key)} aria-pressed={filter === key} className={`mo-summary-card mo-summary-${key}`}>
              <Icon size={24} /><span>{label}<strong>{summary ? summary[field] : loading ? '...' : 'Unavailable'}</strong></span>
            </button>
          ))}
        </div>
  );
}

export default function MaterialOrdersPanel({ role = 'user', embedded = false }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState(() => new Set());
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filter = searchParams.get('filter') || 'all';
  const queryText = searchParams.get('q') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = searchParams.get('page') || '1';
  const reference = searchParams.get('order') || '';
  const [searchDraft, setSearchDraft] = useState(queryText);
  const [summary, setSummary] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [downloading, setDownloading] = useState(null);
  const requestRef = useRef(null);
  useEffect(() => { setSearchDraft(queryText); }, [queryText]);
  const changeQuery = (values) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('order');
    params.set('page', '1');
    for (const [key, value] of Object.entries(values)) {
      if (value) params.set(key, String(value)); else params.delete(key);
    }
    router.replace(`${pathname}?${params}`, { scroll: false });
  };
  const toggleOrder = (id) => setExpanded(current => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const downloadInvoice = async (order) => {
    setDownloading(order.id);
    try {
      const response = await fetch(`/api/orders/${order.id}/invoice/pdf?type=shop_order&disposition=attachment`, { headers: { Authorization: `Bearer ${getToken()}` } });
      if (!response.ok) throw new Error('Invoice could not be downloaded. Please try again.');
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = url; link.download = `invoice-${order.order_reference || order.id}.pdf`;
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) { setError(err.message); }
    finally { setDownloading(null); }
  };
  const [focusReference, setFocusReference] = useState('');
  const focusedOrder = useRef(false);
  const [drafts, setDrafts] = useState({});
  const [saving, setSaving] = useState(null);

  const [returnModalOrder, setReturnModalOrder] = useState(null);
  const [returnReason, setReturnReason] = useState(RETURN_REASONS[0]);
  const [returnDescription, setReturnDescription] = useState('');
  const [returnActionType, setReturnActionType] = useState('REPLACEMENT');
  const [returnRefundPref, setReturnRefundPref] = useState('WALLET');
  const [returnUpiId, setReturnUpiId] = useState('');
  const [returnProofImages, setReturnProofImages] = useState([]);
  const [returnUploading, setReturnUploading] = useState(false);
  const [returnSubmitting, setReturnSubmitting] = useState(false);
  const [returnError, setReturnError] = useState('');
  const [returnSuccess, setReturnSuccess] = useState('');
  const [adminReturnNotes, setAdminReturnNotes] = useState({});
  const [adminPickupDates, setAdminPickupDates] = useState({});
  const [cancellingId, setCancellingId] = useState(null);

  const getToken = useCallback(() => (
    typeof window === 'undefined' ? '' : localStorage.getItem(TOKEN_KEYS[role]) || ''
  ), [role]);

  const loadOrders = useCallback(async (quiet = false) => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    if (!quiet) setLoading(true);
    try {
      const token = getToken();
      if (!token) throw new Error('Please sign in to view material orders.');
      if (!quiet) setError('');
      const query = new URLSearchParams({ paged: '1', filter, q: queryText, sort, page, order: reference });
      const response = await fetch(role === 'user' ? `/api/material-orders?${query}` : '/api/material-orders', {
        signal: controller.signal,
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'Orders could not be loaded');
      if (controller.signal.aborted) return;
      setOrders(data.data || []);
      setSummary(data.summary || null);
      if (data.pagination) setPagination(data.pagination);
      setError('');
    } catch (err) {
      if (!controller.signal.aborted) { setError(err.message); setOrders([]); setSummary(null); }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [getToken, role, filter, queryText, sort, page, reference]);

  useEffect(() => {
    loadOrders();
    const refresh = () => { if (document.visibilityState === 'visible') loadOrders(true); };
    window.addEventListener('focus', refresh);
    return () => { requestRef.current?.abort(); window.removeEventListener('focus', refresh); };
  }, [loadOrders]);

  useEffect(() => {
    if (focusedOrder.current === reference || !orders.length || typeof window === 'undefined') return;
    const ref = reference;
    if (!ref) return;
    const match = orders.find((order) => order.order_reference === ref);
    if (!match) return;
    focusedOrder.current = ref;
    setFocusReference(ref);
    setExpanded(current => new Set(current).add(match.id));
    const timer = setTimeout(() => {
      document.getElementById(`material-order-${match.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    return () => clearTimeout(timer);
  }, [orders, reference]);

  const handleOpenReturnModal = (order) => {
    setReturnModalOrder(order);
    setReturnReason(RETURN_REASONS[0]);
    setReturnDescription('');
    setReturnActionType('REPLACEMENT');
    setReturnRefundPref('WALLET');
    setReturnUpiId('');
    setReturnProofImages([]);
    setReturnError('');
    setReturnSuccess('');
  };

  const handleProofUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (returnProofImages.length >= 6) {
      setReturnError('You can upload up to 6 proof images.');
      return;
    }
    setReturnUploading(true);
    setReturnError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/returns/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${getToken()}` },
        body: fd,
      });
      const d = await res.json();
      if (!res.ok || !d.success) throw new Error(d.error || 'Upload failed');
      setReturnProofImages((prev) => [...prev, d.url]);
    } catch (err) {
      setReturnError(err.message);
    } finally {
      setReturnUploading(false);
      e.target.value = '';
    }
  };

  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    if (!returnModalOrder) return;
    const needsProof = ![
      'Change of mind (unused, sealed)',
      'Other',
    ].includes(returnReason);
    if (needsProof && returnProofImages.length === 0) {
      setReturnError('Please upload at least one proof photo for damaged, wrong, short or defective items.');
      return;
    }
    setReturnSubmitting(true);
    setReturnError('');
    try {
      const token = getToken();
      const res = await fetch(`/api/material-orders/${returnModalOrder.id}/return`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          reason: returnReason,
          description: returnDescription,
          proof_images: returnProofImages,
          action_type: returnActionType,
          refund_preference: returnRefundPref,
          upi_id: returnUpiId,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Return request failed');
      setReturnSuccess('Return request submitted successfully. Our team will review it shortly.');
      setTimeout(() => {
        setReturnModalOrder(null);
        setReturnSuccess('');
        loadOrders(true);
      }, 1200);
    } catch (err) {
      setReturnError(err.message);
    } finally {
      setReturnSubmitting(false);
    }
  };

  const handleUpdateReturnStatus = async (orderId, newStatus) => {
    setSaving(orderId);
    setError('');
    try {
      const notes = adminReturnNotes[orderId] || '';
      const pickupDate = adminPickupDates[orderId] || null;
      const res = await fetch(`/api/material-orders/${orderId}/return`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          status: newStatus,
          admin_notes: notes,
          pickup_date: pickupDate || undefined,
        }),
      });
      const d = await res.json();
      if (!res.ok || !d.success) throw new Error(d.error || 'Failed to update return');
      await loadOrders(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(null);
    }
  };

  const handleMarkRefundProcessed = async (orderId) => {
    setSaving(orderId);
    setError('');
    try {
      const notes = adminReturnNotes[orderId] || 'Manual UPI/bank refund confirmed';
      const res = await fetch(`/api/material-orders/${orderId}/return`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ action: 'mark_refund_processed', admin_notes: notes }),
      });
      const d = await res.json();
      if (!res.ok || !d.success) throw new Error(d.error || 'Failed to mark refund processed');
      await loadOrders(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(null);
    }
  };

  const handleCancelOrder = async (order) => {
    if (!window.confirm(`Cancel order ${order.order_reference || `#${order.id}`}? Paid amount will be refunded to your MTBOSS Wallet where applicable.`)) {
      return;
    }
    setCancellingId(order.id);
    setError('');
    try {
      const res = await fetch('/api/material-orders', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          id: order.id,
          action: 'cancel',
          note: 'Cancelled by customer before dispatch',
        }),
      });
      const d = await res.json();
      if (!res.ok || !d.success) throw new Error(d.error || 'Could not cancel order');
      await loadOrders(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  const updateOrder = async (order) => {
    const draft = drafts[order.id] || {};
    const status = draft.status || order.status;
    if (status === order.status && !draft.note && !draft.estimated_delivery_date) {
      setError('Choose a new status or add an update note.');
      return;
    }
    setSaving(order.id);
    setError('');
    try {
      const response = await fetch('/api/material-orders', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          id: order.id,
          status,
          note: draft.note || '',
          estimated_delivery_date: draft.estimated_delivery_date || null,
          amount_received: draft.amount_received || null,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'Order could not be updated');
      setOrders((current) => current.map((item) => item.id === order.id ? data.data : item));
      setDrafts((current) => ({ ...current, [order.id]: {} }));
      setExpanded(current => new Set(current).add(order.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(null);
    }
  };

  return (
    <section className={`material-orders-panel ${embedded ? '' : 'w-full'}`}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="material-orders-eyebrow text-[10px] font-black uppercase tracking-[0.3em]">
            {role === 'user' ? 'Purchase History' : 'Assigned Material Orders'}
          </p>
          <h1 className="material-orders-title mt-1 text-2xl font-black uppercase">
            {role === 'user' ? 'Your orders' : 'Manage Material Orders'}
          </h1>
          <p className="material-orders-subtitle mt-1 text-sm">
            {role === 'user'
              ? 'Follow every update from order placement through delivery and returns.'
              : 'Only orders assigned to this account are shown here.'}
          </p>
        </div>
        <button type="button" onClick={() => loadOrders()} className="material-orders-refresh rounded-lg border px-4 py-2 text-xs font-bold">
          Refresh
        </button>
      </div>

      {error && <div role="alert" className="material-orders-error mb-4 rounded-lg border p-3 text-sm">{error}</div>}

      {role === 'user' && <>
        <OrderSummary summary={summary} loading={loading} filter={filter} onFilter={key => changeQuery({ filter: key, q: '' })} />
        <div className="mo-toolbar">
          <form onSubmit={event => { event.preventDefault(); changeQuery({ q: searchDraft }); }} className="mo-search">
            <Search size={19} aria-hidden="true" /><input aria-label="Search orders by order ID or product" placeholder="Search by order ID or product name" value={searchDraft} onChange={event => setSearchDraft(event.target.value)} />
            <button type="submit">Search</button>
          </form>
          <select aria-label="Sort orders" value={sort} onChange={event => changeQuery({ sort: event.target.value })}>
            <option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="amount_high">Amount: high to low</option><option value="amount_low">Amount: low to high</option>
          </select>
          <div className="mo-filters" role="group" aria-label="Filter orders">
            {['all', 'active', 'delivered', 'cancelled', 'returns'].map(value => <button key={value} type="button" aria-pressed={filter === value} onClick={() => changeQuery({ filter: value })}>{value === 'all' ? 'All Orders' : value}</button>)}
          </div>
        </div>
      </>}
      {error && !orders.length ? null : loading ? <div aria-label="Loading orders" role="status" className="mo-skeletons">{[1,2,3].map(key => <div key={key} className="mo-skeleton" />)}</div> : orders.length === 0 ? (
        <div className="material-orders-surface rounded-xl border p-12 text-center">
          <div className="text-3xl">📦</div>
          <p className="mt-3 font-bold text-zinc-800">No material orders found</p>
          <p className="mt-1 text-sm text-zinc-500">
            {role === 'user' ? 'Try another filter or search, or browse Shop Now to place an order.' : 'Assigned orders will appear here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const draft = drafts[order.id] || {};
            const isExpanded = expanded.has(order.id);
            const availableStatuses = role === 'supplier'
              ? UPDATE_STATUSES.filter((status) => !['delivered'].includes(status))
              : UPDATE_STATUSES;
            const returnStatus = order.return_status || 'NONE';
            const returnActions = RETURN_NEXT_ACTIONS[returnStatus] || [];
            const returnDetails = parseReturnDetails(order);
            const proofImages = parseProofImages(order);
            const refund = (order.return_action || returnDetails.action_type) === 'REFUND';
            const activeStep = returnStepIndex(refund && returnStatus === 'COMPLETED' && returnDetails.refund_status !== 'PROCESSED' ? 'PROCESSING' : returnStatus);
            const refundStatus = returnDetails.refund_status || null;
            return (
              <article
                key={order.id}
                id={`material-order-${order.id}`}
                className={`material-order-card overflow-hidden rounded-xl border shadow-sm ${order.order_reference === focusReference ? 'ring-2 ring-emerald-500' : ''}`}
              >
                <div className="p-5">
                  <div className="mo-product-row">
                    <div className="mo-product-image">
                      <Package size={36} aria-label="Product image unavailable" />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {order.product_image && <img src={order.product_image} alt={order.material_type || 'Ordered material'} loading="lazy" onError={event => { event.currentTarget.hidden = true; }} />}
                    </div>
                    <div className="mo-product-info">
                      <div className="material-order-reference text-[10px] font-black uppercase tracking-widest">
                        {order.order_intent && <span className="material-order-intent mr-2 rounded px-2 py-1">{order.order_intent === 'quote' ? 'Quote request' : 'Direct order'}</span>}
                        {order.order_reference || `Material Order #${order.id}`}
                      </div>
                      <h2 className="material-order-title mt-2 text-lg font-black">
                        {order.material_type || order.category_name}
                      </h2>
                      <p className="material-order-description mt-1 text-sm">
                        {[order.category_name, order.subcategory_name, order.brand_company].filter(Boolean).join(' · ') || 'Material request'}
                      </p>
                      {role === 'admin' && order.is_free_tier_order && (
                        <div className="mt-2 inline-flex flex-wrap items-center gap-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/60 px-3 py-1.5 text-xs text-amber-900 dark:text-amber-200">
                          <span className="font-extrabold text-amber-700 dark:text-amber-400">⚠️ Free Tier Vendor Item</span>
                          <span>•</span>
                          <span>Vendor: <strong>{order.free_vendor_shop_name || 'Vendor #' + order.free_tier_vendor_id}</strong> ({order.free_vendor_phone || 'No phone'})</span>
                          <span>•</span>
                          <span className="text-red-600 dark:text-red-400 font-bold">Call Vendor to buy Paid Plan before payout!</span>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span
                        className="material-order-status rounded-full px-3 py-1 text-xs font-black uppercase"
                        style={{ backgroundColor: statusTone(order.status) }}
                      >
                        {STATUS_LABELS[order.status] || order.status}
                      </span>
                    {returnStatus !== 'NONE' && (
                        <span
                          className="rounded-full px-3 py-1 text-[10px] font-black uppercase text-white"
                          style={{ backgroundColor: returnTone(returnStatus) }}
                        >
                          {RETURN_STATUS_LABELS[returnStatus] || returnStatus}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="material-order-meta-grid mt-5 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    <div><span className="material-order-meta-label block text-[10px] font-bold uppercase">Quantity</span>{order.quantity_text || '—'}</div>
                    <div><span className="material-order-meta-label block text-[10px] font-bold uppercase">Delivery City</span>{order.selected_city || '—'}</div>
                    <div><span className="material-order-meta-label block text-[10px] font-bold uppercase">Order date</span>{formatDate(order.created_at)}</div>
                    <div><span className="material-order-meta-label block text-[10px] font-bold uppercase">Total amount</span>{Number(order.grand_total ?? order.product_total ?? 0).toLocaleString("en-IN", { style: "currency", currency: "INR" })}</div>
                    <div><span className="material-order-meta-label block text-[10px] font-bold uppercase">Estimated Delivery</span>{formatDate(order.estimated_delivery_date)}</div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        toggleOrder(order.id);
                      }}
                      className="material-orders-toggle mo-action"
                      aria-expanded={isExpanded}
                      aria-controls={`material-order-details-${order.id}`}
                    >
                      {isExpanded ? 'Show Summary' : 'View Details'}
                    </button>

                    <button type="button" className="mo-action" disabled={downloading === order.id} onClick={() => downloadInvoice(order)}><Download size={16} />{downloading === order.id ? 'Downloading...' : 'Download Invoice'}</button>
                    <button type="button" className="mo-action" onClick={() => {
                      setExpanded(current => new Set(current).add(order.id));
                      requestAnimationFrame(() => document.getElementById(`material-order-details-${order.id}`)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }));
                    }}><Truck size={16} />Track Order</button>
                    {role === 'user' && canCustomerCancel(order) && (
                      <button
                        type="button"
                        disabled={cancellingId === order.id}
                        onClick={() => handleCancelOrder(order)}
                        className="material-orders-cancel-btn rounded-lg border px-3 py-1.5 text-xs font-black uppercase tracking-wide disabled:opacity-50"
                      >
                        {cancellingId === order.id ? 'Cancelling…' : 'Cancel order'}
                      </button>
                    )}

                    {role === 'user' && canCustomerRequestReturn(order) && (
                      <button
                        type="button"
                        onClick={() => handleOpenReturnModal(order)}
                        className="material-orders-return-btn rounded-lg border px-3 py-1.5 text-xs font-black uppercase tracking-wide"
                      >
                        Return / Replace
                      </button>
                    )}
                  </div>
                </div>

                <div className={`mo-expand ${isExpanded ? "is-open" : ""}`} inert={!isExpanded} aria-hidden={!isExpanded}><div className="mo-expand-inner">
                  <div id={`material-order-details-${order.id}`} className="material-order-details border-t p-5">
                    <OrderTimeline order={order} />
                    <div className="material-order-overview mb-6 grid gap-4 rounded-lg border p-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                      <div><span className="block text-[9px] font-black uppercase text-zinc-400">Purchased On</span>{formatDate(order.created_at, true)}</div>
                      <div><span className="block text-[9px] font-black uppercase text-zinc-400">Requested Delivery</span>{formatDate(order.delivery_date)}</div>
                      <div><span className="block text-[9px] font-black uppercase text-zinc-400">Brand / Company</span>{order.brand_company || '—'}</div>
                      <div><span className="block text-[9px] font-black uppercase text-zinc-400">Product Total</span>{Number(order.product_total) > 0 ? `₹${Number(order.product_total).toLocaleString('en-IN')}` : '—'}</div>
                      <div><span className="block text-[9px] font-black uppercase text-zinc-400">Shipping</span>{Number.isFinite(Number(order.shipping_cost)) ? `₹${Number(order.shipping_cost).toLocaleString('en-IN')}` : '—'}</div>
                      {Number(order.wallet_used) > 0 && (
                        <div><span className="block text-[9px] font-black uppercase text-emerald-600">Paid from wallet</span><strong className="text-emerald-700">₹{Number(order.wallet_used).toLocaleString('en-IN')}</strong></div>
                      )}
                      <div><span className="block text-[9px] font-black uppercase text-zinc-400">Grand Total</span>{Number(order.grand_total) > 0 ? `₹${Number(order.grand_total).toLocaleString('en-IN')}` : (order.amount_received ? `₹${Number(order.amount_received).toLocaleString('en-IN')}` : 'Final amount pending')}</div>
                      <div>
                        <span className="block text-[9px] font-black uppercase text-zinc-400">Payment</span>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${
                          order.payment_status === 'PAID'
                            ? 'bg-emerald-100 text-emerald-800'
                            : (order.payment_method === 'COD' || !order.payment_method)
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-zinc-100 text-zinc-800'
                        }`}>
                          {order.payment_method === 'ONLINE' ? 'Online (UPI/Cards)' : (order.payment_method === 'WALLET' ? 'Wallet' : 'Cash on Delivery')} · {order.payment_status || 'PENDING'}
                        </span>
                      </div>
                      {order.billing_gstin && <div className="sm:col-span-2 break-words"><span className="block text-[9px] font-black uppercase text-zinc-400">GSTIN</span>{order.billing_gstin}</div>}
                      <div className="sm:col-span-2"><span className="block text-[9px] font-black uppercase text-zinc-400">Shipping and billing address</span>{order.delivery_address || '—'}</div>
                      <div><span className="block text-[9px] font-black uppercase text-zinc-400">Contact</span>{order.user_phone || '—'}</div>
                      {order.message && <div className="sm:col-span-2 lg:col-span-3"><span className="block text-[9px] font-black uppercase text-zinc-400">Order Requirements</span>{order.message}</div>}
                    </div>

                      <div className="mo-detail-grid">
                      <div><h3>Customer & invoice</h3><p>{order.user_name}</p><p>{order.user_email?.endsWith('@otp.mtboss.local') ? '' : order.user_email}</p><p>Invoice: {order.order_reference || `MO-${order.id}`}</p></div>
                      <div><h3>Product breakdown</h3><p>{order.material_type || order.category_name} &middot; {order.quantity_text}</p><p>Unit price: {order.indicative_unit_price == null ? 'Not recorded' : Number(order.indicative_unit_price).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</p><p>Discount: {Number(order.coupon_discount || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}{order.coupon_code ? ` (${order.coupon_code})` : ''}</p><p>GST included: {order.invoice_gst == null ? 'Not applicable' : Number(order.invoice_gst).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</p></div>
                    </div>
                    {returnStatus !== 'NONE' && (
                      <div className="material-return-panel mb-6 rounded-lg border p-4">
                        <p className="mb-2 text-xs font-black uppercase tracking-wider text-zinc-700">Return / replacement</p>

                        {returnStatus !== 'REJECTED' ? (
                          <ol className="material-return-steps mb-4">
                            {RETURN_FLOW_STEPS.map((step, index) => {
                              const done = activeStep >= index;
                              const current = activeStep === index;
                              return (
                                <li
                                  key={step.key}
                                  className={`material-return-step ${done ? 'is-done' : ''} ${current ? 'is-current' : ''}`}
                                >
                                  <span className="material-return-step-dot">{index + 1}</span>
                                  <span className="material-return-step-label">{step.key === 'REQUESTED' ? 'Return Requested' : step.key === 'PROCESSING' ? (refund ? 'Refund Processing' : 'Replacement Processing') : step.key === 'COMPLETED' ? (refund ? 'Refund Completed' : 'Replacement Completed') : step.label}</span>
                                </li>
                              );
                            })}
                          </ol>
                        ) : (
                          <p className="mb-3 text-sm font-semibold text-red-700">Return request was rejected.</p>
                        )}

                        <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                          <div><span className="block text-[9px] font-black uppercase text-zinc-400">Status</span>{RETURN_STATUS_LABELS[returnStatus] || returnStatus}</div>
                          {returnDetails.admin_notes && <div><span className="material-order-meta-label">{returnStatus === 'REJECTED' ? 'Rejection reason' : 'Return update'}</span>{returnDetails.admin_notes}</div>}
                          <div><span className="block text-[9px] font-black uppercase text-zinc-400">Reason</span>{order.return_reason || '—'}</div>
                          <div><span className="block text-[9px] font-black uppercase text-zinc-400">Action</span>{order.return_action || returnDetails.action_type || '—'}</div>
                          <div><span className="block text-[9px] font-black uppercase text-zinc-400">Requested</span>{formatDate(order.return_requested_at, true)}</div>
                          {returnDetails.pickup_date && (
                            <div><span className="block text-[9px] font-black uppercase text-zinc-400">Pickup date</span>{formatDate(returnDetails.pickup_date)}</div>
                          )}
                          {returnDetails.refund_preference && (
                            <div><span className="block text-[9px] font-black uppercase text-zinc-400">Refund preference</span>{returnDetails.refund_preference}{returnDetails.upi_id ? ` · ${returnDetails.upi_id}` : ''}</div>
                          )}
                          {refundStatus && refundStatus !== 'NONE' && (
                            <div><span className="block text-[9px] font-black uppercase text-zinc-400">Refund status</span>{refundStatus}</div>
                          )}
                          {Number(returnDetails.refund_amount) > 0 && (
                            <div><span className="block text-[9px] font-black uppercase text-zinc-400">Refund amount</span>₹{Number(returnDetails.refund_amount).toLocaleString('en-IN')}</div>
                          )}
                          {proofImages.length > 0 && (
                            <div className="sm:col-span-2 lg:col-span-3">
                              <span className="block text-[9px] font-black uppercase text-zinc-400 mb-2">Proof images</span>
                              <div className="flex flex-wrap gap-2">
                                {proofImages.map((url) => (
                                  <a key={url} href={url} target="_blank" rel="noreferrer" className="block h-16 w-16 overflow-hidden rounded border border-zinc-200">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={url} alt="Return proof" className="h-full w-full object-cover" />
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {['admin', 'supplier'].includes(role) && (returnActions.length > 0 || (role === 'admin' && refundStatus === 'PENDING_MANUAL')) && (
                          <div className="mt-4 border-t border-zinc-200 pt-4">
                            <label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-zinc-500" htmlFor={`return-notes-${order.id}`}>
                              Admin / supplier notes
                            </label>
                            <textarea
                              id={`return-notes-${order.id}`}
                              value={adminReturnNotes[order.id] || ''}
                              onChange={(event) => setAdminReturnNotes((current) => ({
                                ...current,
                                [order.id]: event.target.value,
                              }))}
                              rows={2}
                              placeholder="Optional notes for the customer"
                              className="mb-3 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                            />
                            {['REQUESTED', 'APPROVED'].includes(returnStatus) && (
                              <div className="mb-3">
                                <label className="mb-1 block text-[10px] font-black uppercase tracking-wider text-zinc-500" htmlFor={`return-pickup-${order.id}`}>
                                  Pickup date
                                </label>
                                <input
                                  id={`return-pickup-${order.id}`}
                                  type="date"
                                  value={adminPickupDates[order.id] || ''}
                                  onChange={(event) => setAdminPickupDates((current) => ({
                                    ...current,
                                    [order.id]: event.target.value,
                                  }))}
                                  className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                                />
                              </div>
                            )}
                            <div className="flex flex-wrap gap-2">
                              {returnActions.map((action) => (
                                <button
                                  key={action.status}
                                  type="button"
                                  disabled={saving === order.id}
                                  onClick={() => handleUpdateReturnStatus(order.id, action.status)}
                                  className={`rounded-lg px-4 py-2 text-xs font-black uppercase disabled:opacity-50 ${
                                    action.status === 'REJECTED'
                                      ? 'material-orders-return-reject'
                                      : 'material-orders-update'
                                  }`}
                                >
                                  {saving === order.id ? 'Saving…' : action.label}
                                </button>
                              ))}
                              {role === 'admin' && refundStatus === 'PENDING_MANUAL' && (
                                <button
                                  type="button"
                                  disabled={saving === order.id}
                                  onClick={() => handleMarkRefundProcessed(order.id)}
                                  className="material-orders-update rounded-lg px-4 py-2 text-xs font-black uppercase disabled:opacity-50"
                                >
                                  {saving === order.id ? 'Saving…' : 'Mark UPI refund paid'}
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="space-y-0">
                      {(order.history || []).map((event, index) => (
                        <div key={event.id || `${event.status}-${index}`} className="relative flex gap-3 pb-5 last:pb-0">
                          {index < order.history.length - 1 && <span className="absolute left-[7px] top-4 h-full w-px bg-zinc-300" />}
                          <span className="relative mt-1 h-4 w-4 shrink-0 rounded-full border-4 border-blue-100 bg-blue-600" />
                          <div>
                            <p className="text-sm font-bold text-zinc-900">{event.title}</p>
                            {event.note && <p className="mt-0.5 text-sm text-zinc-600">{event.note}</p>}
                            <p className="mt-0.5 text-[11px] text-zinc-400">
                              {formatDate(event.created_at, true)}{event.actor_name ? ` · ${event.actor_name}` : ''}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {role !== 'user' && !['delivered', 'fulfilled', 'cancelled', 'returned'].includes(order.status) && (
                      <div className="mt-6 rounded-lg border border-zinc-200 bg-white p-4">
                        <p className="mb-3 text-xs font-black uppercase tracking-wider text-zinc-700">Post order update</p>
                        <div className="grid gap-3 md:grid-cols-3">
                          <select
                            value={draft.status || order.status}
                            onChange={(event) => setDrafts((current) => ({
                              ...current,
                              [order.id]: { ...draft, status: event.target.value },
                            }))}
                            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
                          >
                            {availableStatuses.map((status) => <option key={status} value={status}>{STATUS_LABELS[status]}</option>)}
                          </select>
                          <input
                            type="date"
                            value={draft.estimated_delivery_date || ''}
                            onChange={(event) => setDrafts((current) => ({
                              ...current,
                              [order.id]: { ...draft, estimated_delivery_date: event.target.value },
                            }))}
                            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                            aria-label="Estimated delivery date"
                          />
                          <input
                            value={draft.note || ''}
                            onChange={(event) => setDrafts((current) => ({
                              ...current,
                              [order.id]: { ...draft, note: event.target.value },
                            }))}
                            placeholder="Update note for customer"
                            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                          />
                          {role === 'admin' && ['delivered', 'fulfilled'].includes(draft.status || order.status) && (
                            <input
                              type="number"
                              min="0"
                              value={draft.amount_received || ''}
                              onChange={(event) => setDrafts((current) => ({
                                ...current,
                                [order.id]: { ...draft, amount_received: event.target.value },
                              }))}
                              placeholder="Final order amount (₹)"
                              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                            />
                          )}
                        </div>
                        <button
                          type="button"
                          disabled={saving === order.id}
                          onClick={() => updateOrder(order)}
                          className="material-orders-update mt-3 rounded-lg px-5 py-2 text-xs font-black uppercase disabled:opacity-50"
                        >
                          {saving === order.id ? 'Saving…' : 'Update Order'}
                        </button>
                        {role === 'supplier' && (
                          <p className="mt-2 text-xs text-zinc-500">
                            Use the existing fulfil order action after delivery to record the received amount and commission.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div></div>
              </article>
            );
          })}
        </div>
      )}

      {role === 'user' && !loading && !error && <nav className="mo-pagination" aria-label="Order pages">
        <span>{pagination.total} orders &middot; Page {pagination.page} of {pagination.pages}</span>
        <button type="button" disabled={pagination.page <= 1} onClick={() => changeQuery({ page: pagination.page - 1 })}>Previous</button>
        <button type="button" disabled={pagination.page >= pagination.pages} onClick={() => changeQuery({ page: pagination.page + 1 })}>Next</button>
      </nav>}
      {returnModalOrder && (
        <div className="material-return-modal-backdrop" role="presentation" onClick={() => !returnSubmitting && setReturnModalOrder(null)}>
          <div
            className="material-return-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="return-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-700">Return request</p>
                <h2 id="return-modal-title" className="mt-1 text-lg font-black text-zinc-900">
                  {returnModalOrder.order_reference || `Order #${returnModalOrder.id}`}
                </h2>
                <p className="mt-1 text-sm text-zinc-600">
                  {[returnModalOrder.material_type, returnModalOrder.category_name].filter(Boolean).join(' · ')}
                </p>
              </div>
              <button
                type="button"
                className="rounded-lg border border-zinc-200 px-2 py-1 text-xs font-bold text-zinc-600"
                onClick={() => !returnSubmitting && setReturnModalOrder(null)}
              >
                Close
              </button>
            </div>

            <form onSubmit={handleReturnSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-[10px] font-black uppercase tracking-wider text-zinc-500" htmlFor="return-reason">
                  Reason
                </label>
                <select
                  id="return-reason"
                  value={returnReason}
                  onChange={(event) => setReturnReason(event.target.value)}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                  required
                >
                  {RETURN_REASONS.map((reason) => (
                    <option key={reason} value={reason}>{reason}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-black uppercase tracking-wider text-zinc-500" htmlFor="return-description">
                  Description
                </label>
                <textarea
                  id="return-description"
                  value={returnDescription}
                  onChange={(event) => setReturnDescription(event.target.value)}
                  rows={3}
                  placeholder="Describe the issue (damage, mismatch, shortage…)"
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <p className="mb-2 text-[10px] font-black uppercase tracking-wider text-zinc-500">Resolution</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <label className={`rounded-lg border px-3 py-2 text-sm ${returnActionType === 'REPLACEMENT' ? 'border-sky-500 bg-sky-50' : 'border-zinc-200'}`}>
                    <input
                      type="radio"
                      name="return-action"
                      className="mr-2"
                      checked={returnActionType === 'REPLACEMENT'}
                      onChange={() => setReturnActionType('REPLACEMENT')}
                    />
                    Replacement
                  </label>
                  <label className={`rounded-lg border px-3 py-2 text-sm ${returnActionType === 'REFUND' ? 'border-sky-500 bg-sky-50' : 'border-zinc-200'}`}>
                    <input
                      type="radio"
                      name="return-action"
                      className="mr-2"
                      checked={returnActionType === 'REFUND'}
                      onChange={() => setReturnActionType('REFUND')}
                    />
                    Refund
                  </label>
                </div>
              </div>

              {returnActionType === 'REFUND' && (
                <div className="space-y-3 rounded-lg border border-zinc-200 bg-zinc-50 p-3">
                  <p className="text-[10px] font-black uppercase tracking-wider text-zinc-500">Refund preference</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <label className={`rounded-lg border bg-white px-3 py-2 text-sm ${returnRefundPref === 'WALLET' ? 'border-emerald-500' : 'border-zinc-200'}`}>
                      <input
                        type="radio"
                        name="refund-pref"
                        className="mr-2"
                        checked={returnRefundPref === 'WALLET'}
                        onChange={() => setReturnRefundPref('WALLET')}
                      />
                      MTBOSS Wallet
                    </label>
                    <label className={`rounded-lg border bg-white px-3 py-2 text-sm ${returnRefundPref === 'UPI' ? 'border-emerald-500' : 'border-zinc-200'}`}>
                      <input
                        type="radio"
                        name="refund-pref"
                        className="mr-2"
                        checked={returnRefundPref === 'UPI'}
                        onChange={() => setReturnRefundPref('UPI')}
                      />
                      UPI (manual)
                    </label>
                  </div>
                  {returnRefundPref === 'UPI' && (
                    <input
                      value={returnUpiId}
                      onChange={(event) => setReturnUpiId(event.target.value)}
                      placeholder="yourname@upi"
                      required
                      className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                    />
                  )}
                </div>
              )}

              <div>
                <label className="mb-1 block text-[10px] font-black uppercase tracking-wider text-zinc-500" htmlFor="return-proof">
                  Proof photos (required for damage / wrong / shortage · max 6)
                </label>
                <input
                  id="return-proof"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleProofUpload}
                  disabled={returnUploading || returnProofImages.length >= 6}
                  className="block w-full text-sm"
                />
                {returnUploading && <p className="mt-1 text-xs text-zinc-500">Uploading…</p>}
                {returnProofImages.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {returnProofImages.map((url) => (
                      <div key={url} className="relative h-16 w-16 overflow-hidden rounded border border-zinc-200">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={url} alt="Proof" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          className="absolute right-0 top-0 bg-black/70 px-1 text-[10px] text-white"
                          onClick={() => setReturnProofImages((prev) => prev.filter((item) => item !== url))}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {returnError && <div className="material-orders-error rounded-lg border p-3 text-sm">{returnError}</div>}
              {returnSuccess && <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{returnSuccess}</div>}

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={returnSubmitting}
                  onClick={() => setReturnModalOrder(null)}
                  className="rounded-lg border border-zinc-300 px-4 py-2 text-xs font-bold uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={returnSubmitting}
                  className="material-orders-update rounded-lg px-5 py-2 text-xs font-black uppercase disabled:opacity-50"
                >
                  {returnSubmitting ? 'Submitting…' : 'Submit return request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
