export function ownsTrackedOrder(actor, ownerId) {
  return actor?.role === 'user' && /^[1-9]\d*$/.test(String(ownerId)) && String(actor.id) === String(ownerId);
}
export function courierDisplay(shipment) {
  if (shipment.delivery_type === 'self') return 'MTBOSS Self Delivery';
  const provider = shipment.courier_name?.trim();
  const normalized = provider?.toLowerCase();
  if (!provider || normalized === shipment.seller?.trim().toLowerCase() || normalized === 'mtboss construction private limited') return 'Courier not assigned';
  return provider;
}
export function trackingDetails(record, shipment, admin) {
  const {purchase:p, order_snapshot:s, shipping_address_snapshot:a}=record;
  const items=s.items?.length?s.items:[{name:p.material_type || p.category_name,quantity:p.quantity_text,unit:p.order_unit}];
  const single=items.length===1;
  const variant=single ? p.variant_snapshot || {} : {};
  const due=s.payment_type==='COD' && !['PAID','REFUNDED'].includes(p.payment_status) && !['delivered','cancelled','returned'].includes(shipment.status) && !['cancelled','returned','fulfilled','delivered'].includes(p.status);
  return {id:p.id,admin,items:items.map(item=>({
    name:item.name,quantity:item.quantity,unit:item.unit,
    category:item.category || (single && p.category_name),subcategory:item.subcategory || (single && p.subcategory_name),
    variant:variant.label || item.variant,sku:item.sku || variant.sku,image:item.image || variant.image || (single && record.catalog_image),
    specs:item.specifications || variant.specifications || {},price:item.unit_price ?? item.rate ?? (single?p.indicative_unit_price:null),
    total:item.amount ?? (single?p.product_total:null)
  })),address:{name:a.name,address:a.address,line2:a.address_line_2,city:a.city,state:a.state,pin:a.pin_code,phone:a.phone},
  awb:shipment.delivery_type==='self'?null:shipment.courier_awb,summary:{subtotal:p.product_total,discount:p.coupon_discount,shipping:p.shipping_cost,
    wallet:p.wallet_used,tax:p.gst_amount ?? p.tax_amount,total:p.grand_total,method:p.payment_method || s.payment_type,status:p.payment_status,
    cod:s.payment_type==='COD'?(due?s.cod_amount:0):null}};
}
