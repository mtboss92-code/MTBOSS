import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { assertAgentAccess } from '@/lib/project-management';
import { ensureAssetInventorySchema } from '@/lib/asset-inventory';

export async function GET(req) {
  try {
    await ensureAssetInventorySchema();
    const s = new URL(req.url).searchParams;
    const materialId = Number(s.get('materialId'));
    const lotId = s.get('lotId') ? Number(s.get('lotId')) : null;
    const projectId = s.get('projectId') ? Number(s.get('projectId')) : null;

    if (!Number.isInteger(materialId) && !Number.isInteger(lotId)) {
      return NextResponse.json({ success: false, error: 'materialId or lotId is required' }, { status: 400 });
    }

    const auth = await assertAgentAccess(req, Number.isInteger(projectId) ? projectId : null, 'construction');
    if (!auth.allowed) return auth.response;

    const matRes = Number.isInteger(materialId)
      ? await pool.query(`SELECT * FROM pm_materials WHERE id = $1`, [materialId])
      : await pool.query(
          `SELECT m.* FROM pm_materials m
           JOIN pm_material_lots l ON l.material_id = m.id
           WHERE l.id = $1`,
          [lotId]
        );
    const material = matRes.rows[0];
    if (!material) {
      return NextResponse.json({ success: false, error: 'Material not found' }, { status: 404 });
    }

    const lotParams = [material.id];
    let lotFilter = 'l.material_id = $1 AND NOT l.is_deleted';
    if (Number.isInteger(lotId)) {
      lotParams.push(lotId);
      lotFilter += ` AND l.id = $${lotParams.length}`;
    }

    const lotsRes = await pool.query(
      `SELECT
         l.*,
         pp.name AS purchase_project_name,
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
         ), '[]'::json) AS balances
       FROM pm_material_lots l
       LEFT JOIN pm_projects pp ON pp.id = l.purchase_project_id
       WHERE ${lotFilter}
       ORDER BY l.created_at ASC`,
      lotParams
    );

    const lotIds = lotsRes.rows.map((l) => Number(l.id));
    let movements = [];
    let losses = [];

    if (lotIds.length > 0) {
      const mvRes = await pool.query(
        `SELECT
           mv.*,
           fp.name AS from_project_name,
           tp.name AS to_project_name
         FROM pm_material_movements mv
         LEFT JOIN pm_projects fp ON fp.id = mv.from_project_id
         LEFT JOIN pm_projects tp ON tp.id = mv.to_project_id
         WHERE mv.lot_id = ANY($1::bigint[]) AND NOT mv.is_deleted
         ORDER BY mv.dispatch_date ASC, mv.id ASC`,
        [lotIds]
      );
      movements = mvRes.rows;

      const lossRes = await pool.query(
        `SELECT
           ls.*,
           p.name AS project_name
         FROM pm_material_losses ls
         LEFT JOIN pm_projects p ON p.id = ls.project_id
         WHERE ls.lot_id = ANY($1::bigint[]) AND NOT ls.is_deleted
         ORDER BY ls.loss_date ASC, ls.id ASC`,
        [lotIds]
      );
      losses = lossRes.rows;
    }

    const recovery = {
      issued: movements
        .filter((m) => m.to_location_type === 'project')
        .reduce((sum, m) => sum + Number(m.quantity_dispatched || 0), 0),
      received_confirmed: movements
        .filter((m) => m.to_location_type === 'project' && ['confirmed', 'short'].includes(m.status))
        .reduce((sum, m) => sum + Number(m.quantity_received || 0), 0),
      returned_good: movements
        .filter((m) => (
          m.from_location_type === 'project'
          && ['confirmed', 'short'].includes(m.status)
          && (m.to_location_type === 'warehouse' || m.to_location_type === 'project')
          // count only returns/transfers that bring stock back (not original outbound issue)
          && Number(m.quantity_received || 0) > 0
          && (
            m.to_location_type === 'warehouse'
            || // project-to-project return: later movement back toward purchase/original sites
            (m.note && String(m.note).toLowerCase().includes('return'))
          )
        ))
        .reduce((sum, m) => sum + Number(m.quantity_received || 0), 0),
      broken: losses.filter((l) => l.loss_type === 'broken').reduce((s, l) => s + Number(l.quantity), 0),
      damaged: losses.filter((l) => l.loss_type === 'damaged').reduce((s, l) => s + Number(l.quantity), 0),
      stolen: losses.filter((l) => l.loss_type === 'stolen').reduce((s, l) => s + Number(l.quantity), 0),
      missing: losses.filter((l) => l.loss_type === 'missing').reduce((s, l) => s + Number(l.quantity), 0),
    };
    recovery.remaining_on_sites = lotsRes.rows.reduce((sum, lot) => {
      const bals = Array.isArray(lot.balances) ? lot.balances : [];
      return sum + bals
        .filter((b) => b.location_type === 'project')
        .reduce((s, b) => s + Number(b.quantity || 0), 0);
    }, 0);

    const timeline = [
      ...lotsRes.rows.map((lot) => ({
        type: 'acquired',
        date: lot.created_at,
        lot_id: lot.id,
        acquisition_type: lot.acquisition_type,
        asset_class: lot.asset_class,
        quantity: Number(lot.quantity_acquired),
        purchase_project_id: lot.purchase_project_id,
        purchase_project_name: lot.purchase_project_name,
        amount: Number(lot.amount || 0),
        bill_url: lot.bill_url,
        bill_filename: lot.bill_filename,
        supplier_name: lot.supplier_name,
        note: lot.note,
      })),
      ...movements.map((mv) => ({
        type: 'movement',
        date: mv.dispatch_date,
        id: mv.id,
        lot_id: mv.lot_id,
        status: mv.status,
        quantity_dispatched: Number(mv.quantity_dispatched),
        quantity_received: mv.quantity_received != null ? Number(mv.quantity_received) : null,
        from_location_type: mv.from_location_type,
        from_project_id: mv.from_project_id,
        from_project_name: mv.from_project_name,
        to_location_type: mv.to_location_type,
        to_project_id: mv.to_project_id,
        to_project_name: mv.to_project_name,
        issued_by: mv.issued_by,
        loaded_by: mv.loaded_by,
        received_by: mv.received_by,
        received_date: mv.received_date,
        receipt_photo_url: mv.receipt_photo_url,
        note: mv.note,
      })),
      ...losses.map((ls) => ({
        type: 'loss',
        date: ls.loss_date,
        id: ls.id,
        lot_id: ls.lot_id,
        loss_type: ls.loss_type,
        quantity: Number(ls.quantity),
        project_id: ls.project_id,
        project_name: ls.project_name,
        reported_by: ls.reported_by,
        note: ls.note,
      })),
    ].sort((a, b) => String(a.date).localeCompare(String(b.date)));

    return NextResponse.json({
      success: true,
      material,
      lots: lotsRes.rows,
      movements,
      losses,
      recovery,
      timeline,
    });
  } catch (e) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
