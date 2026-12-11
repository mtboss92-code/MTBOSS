import pool from '../src/lib/db.js';

async function main() {
  const columns = await pool.query(`
    SELECT column_name, data_type, is_nullable, column_default
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'product_variants'
    ORDER BY ordinal_position
  `);
  const counts = await pool.query(`
    SELECT
      (SELECT COUNT(*)::int FROM supplier_materials) AS products,
      (SELECT COUNT(*)::int FROM product_variants) AS variants,
      (SELECT COUNT(DISTINCT product_id)::int FROM product_variants) AS variant_products,
      (SELECT COUNT(*)::int FROM supplier_materials WHERE has_variants = TRUE) AS flagged_products
  `);
  const grouped = await pool.query(`
    SELECT p.id, p.name, p.has_variants, COUNT(v.id)::int AS variant_count
    FROM supplier_materials p
    LEFT JOIN product_variants v ON v.product_id = p.id
    GROUP BY p.id, p.name, p.has_variants
    HAVING COUNT(v.id) > 0 OR p.has_variants = TRUE
    ORDER BY COUNT(v.id) DESC, p.id
  `);
  const ambiguous = await pool.query(`
    SELECT LOWER(TRIM(name)) AS normalized_name,
           COUNT(*)::int AS record_count,
           ARRAY_AGG(id ORDER BY id) AS product_ids,
           ARRAY_AGG(DISTINCT COALESCE(category, '')) AS categories,
           ARRAY_AGG(DISTINCT COALESCE(subcategory, '')) AS subcategories
    FROM supplier_materials
    WHERE COALESCE(is_deleted, FALSE) = FALSE
    GROUP BY LOWER(TRIM(name))
    HAVING COUNT(*) > 1
    ORDER BY COUNT(*) DESC, normalized_name
  `);

  console.log(JSON.stringify({
    columns: columns.rows,
    counts: counts.rows[0],
    groupedProducts: grouped.rows,
    ambiguousSameNameRecords: ambiguous.rows,
    note: 'Dry run only. Same-name records are never auto-grouped.',
  }, null, 2));
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
