import { validateVariantInputs } from './shop-variants.js';

export async function ensureProductVariantSchema(executor) {
  await executor.query(`ALTER TABLE product_variants
    ADD COLUMN IF NOT EXISTS is_default BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS combination_key TEXT,
    ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS legacy_product_id INTEGER REFERENCES supplier_materials(id) ON DELETE SET NULL`);
  await executor.query(`CREATE UNIQUE INDEX IF NOT EXISTS idx_product_variants_one_default
    ON product_variants(product_id) WHERE is_default=TRUE AND is_active=TRUE AND archived_at IS NULL`);
  await executor.query(`CREATE UNIQUE INDEX IF NOT EXISTS idx_product_variants_combination
    ON product_variants(product_id, combination_key) WHERE combination_key IS NOT NULL AND archived_at IS NULL`);
  await executor.query(`CREATE INDEX IF NOT EXISTS idx_product_variants_public_product
    ON product_variants(product_id, sort_order, id) WHERE is_active=TRUE AND archived_at IS NULL`);
}

export async function syncProductVariants(client, productId, inputVariants, fallback = {}) {
  const validation = validateVariantInputs(inputVariants, fallback);
  if (validation.error) throw new Error(validation.error);
  const variants = validation.variants;

  if (variants.length) {
    const skuConflicts = await client.query(
      `SELECT sku FROM (
         SELECT sku FROM supplier_materials WHERE LOWER(TRIM(sku)) = ANY($1::text[]) AND id <> $2
         UNION ALL
         SELECT sku FROM product_variants
          WHERE LOWER(TRIM(sku)) = ANY($1::text[])
            AND product_id <> $2
            AND archived_at IS NULL
       ) conflicts LIMIT 1`,
      [variants.map((variant) => variant.sku.toLowerCase()), productId],
    );
    if (skuConflicts.rows.length) throw new Error(`SKU already exists: ${skuConflicts.rows[0].sku}`);
  }

  // Clear the old default first so the partial unique index stays valid while
  // changing the selected default inside this transaction.
  await client.query('UPDATE product_variants SET is_default=FALSE WHERE product_id=$1', [productId]);
  await client.query('UPDATE product_variants SET combination_key=NULL WHERE product_id=$1 AND archived_at IS NULL', [productId]);

  const saved = [];
  for (let index = 0; index < variants.length; index += 1) {
    const variant = variants[index];
    const status = variant.quantity <= 0 ? 'out_of_stock' : (variant.quantity <= Number(fallback.low_stock_threshold || 5) ? 'low_stock' : 'in_stock');
    if (variant.id) {
      const result = await client.query(
        `UPDATE product_variants SET
           variant_code=COALESCE(NULLIF($3,''),variant_code), name=$4, sku=$5, barcode=NULLIF($6,''), mpn=NULLIF($7,''),
           size=NULLIF($8,''), color=NULLIF($9,''), material=NULLIF($10,''), attributes=$11::jsonb,
           image_url=NULLIF($12,''), mrp=$13, price=$14, quantity=$15, stock_status=$16,
           weight=$17, is_active=$18, is_default=$19, sort_order=$20, combination_key=$21,
           archived_at=CASE WHEN $18 THEN NULL ELSE archived_at END, updated_at=NOW()
         WHERE id=$1 AND product_id=$2 RETURNING *`,
        [variant.id, productId, variant.variant_code, variant.name, variant.sku, variant.barcode, variant.mpn,
          variant.size, variant.color, variant.material, JSON.stringify(variant.attributes), variant.image_url,
          variant.mrp, variant.price, variant.quantity, status, variant.weight, variant.is_active,
          variant.is_default, variant.sort_order, variant.combination_key],
      );
      if (!result.rows.length) throw new Error(`Invalid variant ${variant.id} for this product`);
      saved.push(result.rows[0]);
    } else {
      const code = variant.variant_code || `MTB-VAR-${String(productId).padStart(4, '0')}-${String(index + 1).padStart(2, '0')}`;
      const result = await client.query(
        `INSERT INTO product_variants (
           product_id, variant_code, name, sku, barcode, mpn, size, color, material,
           attributes, image_url, mrp, price, quantity, stock_status, weight,
           is_active, is_default, sort_order, combination_key
         ) VALUES ($1,$2,$3,$4,NULLIF($5,''),NULLIF($6,''),NULLIF($7,''),NULLIF($8,''),NULLIF($9,''),
           $10::jsonb,NULLIF($11,''),$12,$13,$14,$15,$16,$17,$18,$19,$20) RETURNING *`,
        [productId, code, variant.name, variant.sku, variant.barcode, variant.mpn, variant.size, variant.color,
          variant.material, JSON.stringify(variant.attributes), variant.image_url, variant.mrp, variant.price,
          variant.quantity, status, variant.weight, variant.is_active, variant.is_default,
          variant.sort_order, variant.combination_key],
      );
      saved.push(result.rows[0]);
    }
  }

  // Never delete an existing variant: order/stock history can reference it.
  // Missing rows from an edit payload are archived and remain readable.
  await client.query(
    `UPDATE product_variants
        SET is_active=FALSE, is_default=FALSE, archived_at=COALESCE(archived_at,NOW()), updated_at=NOW()
      WHERE product_id=$1 AND NOT (id=ANY($2::int[])) AND archived_at IS NULL`,
    [productId, saved.length ? saved.map((variant) => variant.id) : [-1]],
  );
  return saved;
}
