import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import pool from '@/lib/db';

async function setStock(client, quantity, user, variants) {
  const table = variants ? 'product_variants' : 'supplier_materials';
  const target = variants ? 'v' : 'p';
  const result = await client.query(`
    WITH targets AS MATERIALIZED (
      SELECT ${target}.id, p.id AS product_id, COALESCE(${target}.quantity, 0) AS previous,
        CASE WHEN $1::int = 0 THEN 'out_of_stock'
             WHEN $1 <= COALESCE(p.low_stock_threshold, 5) THEN 'low_stock'
             ELSE 'in_stock' END AS new_status
      FROM supplier_materials p
      ${variants ? 'JOIN product_variants v ON v.product_id = p.id AND v.is_active AND v.archived_at IS NULL' : ''}
      WHERE NOT COALESCE(p.is_deleted, FALSE) AND NOT COALESCE(p.is_archived, FALSE)
      ORDER BY ${target}.id FOR UPDATE OF ${target}
    ), changed AS (
      UPDATE ${table} t SET quantity = $1, stock_status = s.new_status, updated_at = NOW()
      FROM targets s WHERE t.id = s.id
        AND (t.quantity IS DISTINCT FROM $1 OR t.stock_status IS DISTINCT FROM s.new_status)
      RETURNING s.*
    )
    INSERT INTO stock_movements (product_id, variant_id, change_type, quantity_change,
      quantity_before, quantity_after, reason, performed_by_id, performed_by_role, performed_by_name)
    SELECT product_id, ${variants ? 'id' : 'NULL'},
      CASE WHEN previous < $1 THEN 'adjustment_addition'
           WHEN previous > $1 THEN 'adjustment_reduction' ELSE 'audit_correction' END,
      $1 - previous, previous, $1, 'Bulk catalog stock adjustment', $2, 'admin', $3
    FROM changed
  `, [quantity, user.id, user.name || 'Admin']);
  return result.rowCount;
}

export async function POST(req) {
  const user = requireRole(req, 'admin');
  if (!user) return NextResponse.json({ error: 'Admin access required' }, { status: 401 });
  const body = await req.json().catch(() => null);
  const quantity = body?.quantity;
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > 2147483647) {
    return NextResponse.json({ error: 'Enter a valid whole quantity.' }, { status: 400 });
  }
  let client;
  try {
    client = await pool.connect();
    await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ');
    const products = await setStock(client, quantity, user, false);
    const variants = await setStock(client, quantity, user, true);
    await client.query('COMMIT');
    globalThis.__shopProductCache?.clear();
    return NextResponse.json({ products, variants });
  } catch (error) {
    await client?.query('ROLLBACK');
    console.error('Bulk catalog stock update failed', error);
    return NextResponse.json({ error: 'Could not update catalog stock. Please retry.' }, { status: 500 });
  } finally {
    client?.release();
  }
}
