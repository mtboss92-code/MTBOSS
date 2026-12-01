import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import {
  actorFromAdmin,
  assertAgentAccess,
  pageParams,
  writePmPhase2Audit,
} from '@/lib/project-management';
import {
  ACQUISITION_TYPES,
  ASSET_CLASSES,
  adjustLotBalance,
  ensureAssetInventorySchema,
  resolveOrCreateAssetMaterial,
} from '@/lib/asset-inventory';

export async function GET(req) {
  try {
    await ensureAssetInventorySchema();
    const s = new URL(req.url).searchParams;
    const { page, pageSize, offset } = pageParams(s);
    const projectId = s.get('projectId') ? Number(s.get('projectId')) : null;
    const includeWarehouse = s.get('includeWarehouse') !== '0';
    const assetClass = s.get('assetClass') || '';
    const acquisitionType = s.get('acquisitionType') || '';

    if (projectId != null && !Number.isInteger(projectId)) {
      return NextResponse.json({ success: false, error: 'Invalid projectId' }, { status: 400 });
    }

    const auth = await assertAgentAccess(req, projectId, 'construction');
    if (!auth.allowed) return auth.response;

    const params = [];
    const where = ['NOT l.is_deleted'];

    if (assetClass && ASSET_CLASSES.includes(assetClass)) {
      params.push(assetClass);
      where.push(`l.asset_class = $${params.length}`);
    }
    if (acquisitionType && ACQUISITION_TYPES.includes(acquisitionType)) {
      params.push(acquisitionType);
      where.push(`l.acquisition_type = $${params.length}`);
    }

    if (Number.isInteger(projectId)) {
      params.push(projectId);
      const pIdx = params.length;
      const warehouseClause = includeWarehouse
        ? `OR EXISTS (
             SELECT 1 FROM pm_material_lot_balances b2
             WHERE b2.lot_id = l.id AND b2.location_type = 'warehouse' AND b2.quantity > 0
           )`
        : '';
      where.push(`(
        l.purchase_project_id = $${pIdx}
        OR EXISTS (
          SELECT 1 FROM pm_material_lot_balances b
          WHERE b.lot_id = l.id AND b.project_id = $${pIdx} AND b.quantity > 0
        )
        ${warehouseClause}
      )`);
    }

    params.push(pageSize, offset);
    const limitIdx = params.length - 1;
    const offsetIdx = params.length;

    const r = await pool.query(
      `SELECT
         l.*,
         m.name AS material_name,
         m.unit AS material_unit,
         pp.name AS purchase_project_name,
         COALESCE((
           SELECT SUM(b.quantity) FROM pm_material_lot_balances b WHERE b.lot_id = l.id
         ), 0) AS total_balance,
         COALESCE((
           SELECT SUM(b.quantity) FROM pm_material_lot_balances b
           WHERE b.lot_id = l.id AND b.location_type = 'warehouse'
         ), 0) AS warehouse_qty,
         COALESCE((
           SELECT json_agg(json_build_object(
             'location_type', b.location_type,
             'project_id', b.project_id,
             'project_name', p.name,
             'quantity', b.quantity
           ) ORDER BY b.location_type, p.name)
           FROM pm_material_lot_balances b
           LEFT JOIN pm_projects p ON p.id = b.project_id
           WHERE b.lot_id = l.id AND b.quantity > 0
         ), '[]'::json) AS balances,
         COUNT(*) OVER()::int AS total_count
       FROM pm_material_lots l
       JOIN pm_materials m ON m.id = l.material_id
       LEFT JOIN pm_projects pp ON pp.id = l.purchase_project_id
       WHERE ${where.join(' AND ')}
       ORDER BY l.created_at DESC, l.id DESC
       LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
      params
    );

    const total = Number(r.rows[0]?.total_count || 0);
    return NextResponse.json({
      success: true,
      data: r.rows,
      pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
    });
  } catch (e) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await ensureAssetInventorySchema();
    const b = await req.json();
    const assetClass = String(b.asset_class || '').trim();
    const acquisitionType = String(b.acquisition_type || '').trim();
    const qty = Number(b.quantity);
    const rate = Number(b.rate || 0);
    const amount = b.amount !== undefined && b.amount !== '' ? Number(b.amount) : qty * rate;
    const purchaseProjectId = b.purchase_project_id ? Number(b.purchase_project_id) : null;
    const initialLocation = String(b.initial_location_type || '').trim() || (
      acquisitionType === 'company_owned' ? 'warehouse' : 'project'
    );
    const initialProjectId = b.initial_project_id
      ? Number(b.initial_project_id)
      : purchaseProjectId;

    if (!ASSET_CLASSES.includes(assetClass)) {
      return NextResponse.json({ success: false, error: 'Invalid asset_class' }, { status: 400 });
    }
    if (!ACQUISITION_TYPES.includes(acquisitionType)) {
      return NextResponse.json({ success: false, error: 'Invalid acquisition_type' }, { status: 400 });
    }
    if (!Number.isFinite(qty) || qty <= 0) {
      return NextResponse.json({ success: false, error: 'Invalid quantity' }, { status: 400 });
    }
    if (acquisitionType === 'site_purchase' && !Number.isInteger(purchaseProjectId)) {
      return NextResponse.json({ success: false, error: 'purchase_project_id is required for site purchases' }, { status: 400 });
    }
    if (initialLocation === 'project' && !Number.isInteger(initialProjectId)) {
      return NextResponse.json({ success: false, error: 'initial_project_id is required' }, { status: 400 });
    }

    const authProjectId = Number.isInteger(purchaseProjectId)
      ? purchaseProjectId
      : (Number.isInteger(initialProjectId) ? initialProjectId : null);
    const auth = await assertAgentAccess(req, authProjectId, 'construction');
    if (!auth.allowed) return auth.response;

    const c = await pool.connect();
    try {
      await c.query('BEGIN');
      const actor = actorFromAdmin(auth.user || auth.agent);
      const materialId = await resolveOrCreateAssetMaterial(c, {
        materialId: b.material_id,
        materialName: b.material_name,
        unit: b.unit,
        assetClass,
      });

      let receivedId = null;
      // Site purchases feed existing project expense totals via pm_material_received.
      // purchase_project_id never changes when the lot later moves.
      if (acquisitionType === 'site_purchase' && amount > 0) {
        const received = await c.query(
          `INSERT INTO pm_material_received(
             project_id, material_id, supplier_name, supplier_id, quantity, rate, amount,
             received_date, challan_no, note, bill_url, bill_filename, created_by, unit,
             transfer_in
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,FALSE)
           RETURNING id`,
          [
            purchaseProjectId,
            materialId,
            b.supplier_name || null,
            b.supplier_id ? Number(b.supplier_id) : null,
            qty,
            rate,
            Number(amount.toFixed(2)),
            b.acquired_date || new Date().toISOString().slice(0, 10),
            b.challan_no || null,
            b.note || 'Site asset purchase',
            b.bill_url || null,
            b.bill_filename || null,
            actor,
            b.unit || 'pcs',
          ]
        );
        receivedId = Number(received.rows[0].id);
      }

      const lotRes = await c.query(
        `INSERT INTO pm_material_lots(
           material_id, asset_class, acquisition_type, purchase_project_id,
           quantity_acquired, unit, rate, amount, supplier_name, supplier_id,
           challan_no, bill_url, bill_filename, asset_code, note, received_id, created_by
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
         RETURNING *`,
        [
          materialId,
          assetClass,
          acquisitionType,
          acquisitionType === 'site_purchase' ? purchaseProjectId : (purchaseProjectId || null),
          qty,
          b.unit || 'pcs',
          rate,
          Number((amount || 0).toFixed(2)),
          b.supplier_name || null,
          b.supplier_id ? Number(b.supplier_id) : null,
          b.challan_no || null,
          b.bill_url || null,
          b.bill_filename || null,
          b.asset_code || null,
          b.note || null,
          receivedId,
          actor,
        ]
      );
      const lot = lotRes.rows[0];

      await adjustLotBalance(c, {
        lotId: lot.id,
        locationType: initialLocation,
        projectId: initialLocation === 'project' ? initialProjectId : null,
        delta: qty,
      });

      await writePmPhase2Audit(c, 'pm_material_lots', lot.id, 'created', actor, null, lot);
      await c.query('COMMIT');
      return NextResponse.json({ success: true, data: lot }, { status: 201 });
    } catch (e) {
      await c.query('ROLLBACK');
      throw e;
    } finally {
      c.release();
    }
  } catch (e) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
