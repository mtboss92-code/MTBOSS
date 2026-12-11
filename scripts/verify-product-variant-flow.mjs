import pool from '../src/lib/db.js';
import { syncProductVariants } from '../src/lib/product-variant-service.js';

const client = await pool.connect();
try {
  await client.query('BEGIN');
  const product = (await client.query(`
    SELECT id, name, low_stock_threshold FROM supplier_materials
    WHERE COALESCE(is_deleted,FALSE)=FALSE ORDER BY id LIMIT 1 FOR UPDATE
  `)).rows[0];
  if (!product) throw new Error('No product available for transactional verification');

  await syncProductVariants(client, product.id, [
    { sku: `VERIFY-${product.id}-05`, price: 1250, mrp: 1400, quantity: 20, is_active: true, is_default: true, attributes: { thickness: '0.5 mm', dimensions: '8 × 4 ft', grade: '304' } },
    { sku: `VERIFY-${product.id}-08`, price: 1650, mrp: 1850, quantity: 8, is_active: true, attributes: { thickness: '0.8 mm', dimensions: '8 × 4 ft', grade: '304' } },
    { sku: `VERIFY-${product.id}-10`, price: 1980, mrp: 2100, quantity: 0, is_active: true, attributes: { thickness: '1.0 mm', dimensions: '8 × 4 ft', grade: '304' } },
  ], product);

  const summary = (await client.query(`
    SELECT COUNT(*)::int AS variant_count,
           COUNT(*) FILTER (WHERE quantity>0)::int AS purchasable_count,
           MIN(price) FILTER (WHERE quantity>0) AS min_price,
           MAX(price) FILTER (WHERE quantity>0) AS max_price,
           COUNT(*) FILTER (WHERE is_default=TRUE)::int AS defaults
      FROM product_variants
     WHERE product_id=$1 AND is_active=TRUE AND archived_at IS NULL
  `, [product.id])).rows[0];
  if (summary.variant_count !== 3 || summary.purchasable_count !== 2 || Number(summary.min_price) !== 1250 || Number(summary.max_price) !== 1650 || summary.defaults !== 1) {
    throw new Error(`Unexpected variant summary: ${JSON.stringify(summary)}`);
  }

  const filtered = await client.query(`
    SELECT id FROM product_variants
    WHERE product_id=$1 AND is_active=TRUE AND archived_at IS NULL
      AND LOWER(attributes->>'thickness')='0.5 mm'
      AND price BETWEEN 1000 AND 1500
  `, [product.id]);
  if (filtered.rowCount !== 1) throw new Error('Variant-level AND filter verification failed');
  await client.query(`EXPLAIN INSERT INTO material_enquiries
    (user_id, order_reference, order_intent, user_name, user_phone, user_email,
     category_name, category_emoji, product_id, variant_id, variant_label, variant_sku,
     variant_snapshot, indicative_unit_price, material_type, subcategory_name, brand_company,
     quantity_text, order_unit, delivery_date, delivery_address, latitude, longitude, message,
     selected_city, product_total, shipping_cost, grand_total, shipping_breakdown, coupon_code,
     coupon_discount, wallet_used, wallet_redeem_status)
   VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,$14,$15,$16,$17,$18,$19,$20,
     $21,$22,$23,$24,$25,$26,$27,$28,$29::jsonb,$30,$31,$32,$33)`, [
    1, 'VERIFY-ORDER', 'buy', 'Test', '9999999999', null, 'Test', '', product.id,
    filtered.rows[0].id, '0.5 mm', `VERIFY-${product.id}-05`, '{}', 1250, product.name,
    null, null, '1 pcs', 'pcs', null, null, null, null, null, 'Moradabad', 1250, 0,
    1250, '[]', null, 0, 0, 'NONE',
  ]);
  console.log(JSON.stringify({ verified: true, productId: product.id, summary, matchingVariantId: filtered.rows[0].id, orderSnapshotSql: 'valid' }, null, 2));
} finally {
  await client.query('ROLLBACK');
  client.release();
  await pool.end();
}
