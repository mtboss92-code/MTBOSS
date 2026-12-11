import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { SHOP_PUBLIC_VISIBILITY_SQL, parsePriceRanges } from '@/lib/shop-catalogue';
import { mapPublicVariant } from '@/lib/shop-variants';

const noStore = { 'Cache-Control': 'private, no-store, max-age=0' };

export async function GET(req, { params }) {
  const { id: rawId } = await params;
  const productId = Number.parseInt(String(rawId), 10);
  if (!Number.isInteger(productId) || productId < 1) {
    return NextResponse.json({ success: false, error: 'Invalid product' }, { status: 400, headers: noStore });
  }

  const { searchParams } = new URL(req.url);
  const productResult = await pool.query(
    `SELECT m.id, m.name, m.image_url, m.images
       FROM supplier_materials m
      WHERE m.id = $1 AND ${SHOP_PUBLIC_VISIBILITY_SQL}`,
    [productId],
  );
  const product = productResult.rows[0];
  if (!product) {
    return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404, headers: noStore });
  }

  const where = ['product_id = $1', 'is_active = TRUE', 'archived_at IS NULL'];
  const values = [productId];
  const addCsvFilter = (param, attributeKeys, column = null) => {
    const selected = [...new Set(String(searchParams.get(param) || '').split(',').map((value) => value.trim().toLowerCase()).filter(Boolean))];
    if (!selected.length) return;
    values.push(selected);
    const placeholder = `$${values.length}`;
    const checks = [];
    if (column) checks.push(`LOWER(TRIM(COALESCE(${column}, ''))) = ANY(${placeholder}::text[])`);
    for (const key of attributeKeys) checks.push(`LOWER(TRIM(COALESCE(attributes->>'${key}', ''))) = ANY(${placeholder}::text[])`);
    where.push(`(${checks.join(' OR ')})`);
  };
  addCsvFilter('thickness', ['thickness']);
  addCsvFilter('size', ['size', 'dimensions'], 'size');
  addCsvFilter('grade', ['grade']);
  addCsvFilter('material', ['material'], 'material');
  addCsvFilter('color', ['color'], 'color');
  addCsvFilter('finish', ['finish']);
  addCsvFilter('type', ['type']);
  addCsvFilter('pack_size', ['pack_size', 'packSize']);
  const ranges = parsePriceRanges(searchParams.get('priceRange'));
  if (ranges.length) {
    const clauses = ranges.map((range) => {
      const parts = [];
      if (range.min != null) { values.push(range.min); parts.push(`price >= $${values.length}`); }
      if (range.max != null) { values.push(range.max); parts.push(`price <= $${values.length}`); }
      return `(${parts.join(' AND ')})`;
    });
    where.push(`(${clauses.join(' OR ')})`);
  }

  const result = await pool.query(
    `SELECT id, product_id, variant_code, name, sku, size, color, material, attributes,
            image_url, mrp, price, quantity, stock_status, is_default, sort_order
       FROM product_variants
      WHERE ${where.join(' AND ')}
      ORDER BY is_default DESC, sort_order ASC, (quantity > 0) DESC, price ASC, id ASC`,
    values,
  );
  const baseImage = product.image_url || (Array.isArray(product.images) ? product.images[0] : '') || '';
  return NextResponse.json({
    success: true,
    data: {
      product: { id: product.id, name: product.name, image_url: baseImage },
      variants: result.rows.map((row) => mapPublicVariant(row, baseImage)),
    },
  }, { headers: noStore });
}
