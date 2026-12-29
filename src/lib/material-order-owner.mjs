export function ownsMaterialOrder(order, actor) {
  if (!order || actor?.role !== 'user' || actor.id == null) return false;
  if (order.user_id != null) return String(order.user_id) === String(actor.id);
  const email = actor.email?.trim().toLowerCase();
  return Boolean(email && email === order.user_email?.trim().toLowerCase());
}
