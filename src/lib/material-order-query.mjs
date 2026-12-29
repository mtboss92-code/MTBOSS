export const ORDER_FILTERS = {
  all: 'TRUE',
  active: "LOWER(COALESCE(me.status, 'open')) IN ('open','accepted','confirmed','processing','packed','dispatched','out_for_delivery')",
  delivered: "LOWER(me.status) IN ('delivered','fulfilled','completed')",
  cancelled: "LOWER(me.status) IN ('cancelled','rejected','payment_failed')",
  returns: "COALESCE(me.return_status, 'NONE') <> 'NONE'",
};
const SORTS = { newest: 'me.created_at DESC, me.id DESC', oldest: 'me.created_at ASC, me.id ASC', amount_high: 'me.grand_total DESC NULLS LAST, me.id DESC', amount_low: 'me.grand_total ASC NULLS LAST, me.id ASC' };
export function materialOrderQuery(searchParams, scope) {
  const filter = Object.hasOwn(ORDER_FILTERS, searchParams.get('filter')) ? searchParams.get('filter') : 'all';
  const sort = Object.hasOwn(SORTS, searchParams.get('sort')) ? searchParams.get('sort') : 'newest';
  const page = Math.min(100000, Math.max(1, Number.parseInt(searchParams.get('page'), 10) || 1));
  const limit = Math.min(50, Math.max(1, Number.parseInt(searchParams.get('limit'), 10) || 12));
  const params = [...scope.params];
  const conditions = [`(${scope.sql})`, `(${ORDER_FILTERS[filter]})`];
  const search = (searchParams.get('q') || '').trim().slice(0, 120);
  if (search) {
    params.push(`%${search.replace(/[\\%_]/g, '\\$&')}%`);
    const bind = '$' + params.length;
    conditions.push(`(me.order_reference ILIKE ${bind} OR me.material_type ILIKE ${bind} OR me.category_name ILIKE ${bind})`);
  }
  const reference = (searchParams.get('order') || '').slice(0, 100);
  if (reference) { params.push(reference); conditions.push(`me.order_reference = $${params.length}`); }
  return { where: conditions.join(' AND '), params, sortSql: SORTS[sort], page, limit, filter, sort };
}
export const ORDER_STAGES = [
  { label: 'Order Placed', statuses: ['open'] },
  { label: 'Confirmed', statuses: ['accepted', 'confirmed', 'processing', 'packed'] },
  { label: 'Shipped', statuses: ['dispatched'] },
  { label: 'Out for Delivery', statuses: ['out_for_delivery'] },
  { label: 'Delivered', statuses: ['delivered', 'fulfilled', 'completed'] },
];
export function orderTimeline(order) {
  const status = String(order.status || '').toLowerCase();
  const cancelled = ['cancelled', 'rejected', 'payment_failed'].includes(status);
  const history = Array.isArray(order.history) ? order.history : [];
  const current = ORDER_STAGES.findIndex(stage => stage.statuses.includes(status));
  return { cancelled, stages: ORDER_STAGES.map((stage, index) => {
    const event = history.find(event => stage.statuses.includes(String(event.status).toLowerCase()));
    const date = event?.created_at || (index === 0 ? order.created_at : index === 4 ? order.fulfilled_at : null);
    return { label: stage.label, date, state: cancelled ? (date ? 'done' : 'pending') : index === current ? 'current' : (index < current || date) ? 'done' : 'pending' };
  }) };
}
