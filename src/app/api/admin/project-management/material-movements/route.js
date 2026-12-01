import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import {
  actorFromAdmin,
  assertAgentAccess,
  pageParams,
  writePmPhase2Audit,
} from '@/lib/project-management';
import {
  adjustLotBalance,
  ensureAssetInventorySchema,
  getLotBalance,
} from '@/lib/asset-inventory';

export async function GET(req) {
  try {
    await ensureAssetInventorySchema();
    const s = new URL(req.url).searchParams;
    const { page, pageSize, offset } = pageParams(s);
    const projectId = Number(s.get('projectId'));
    const status = s.get('status') || '';
    const lotId = s.get('lotId') ? Number(s.get('lotId')) : null;
    const materialId = s.get('materialId') ? Number(s.get('materialId')) : null;

    if (!Number.isInteger(projectId) && !Number.isInteger(lotId) && !Number.isInteger(materialId)) {
      return NextResponse.json({ success: false, error: 'projectId, lotId or materialId is required' }, { status: 400 });
    }

    const auth = await assertAgentAccess(req, Number.isInteger(projectId) ? projectId : null, 'construction');
    if (!auth.allowed) return auth.response;

    const params = [];
    const where = ['NOT mv.is_deleted'];

    if (Number.isInteger(projectId)) {
      params.push(projectId);
      where.push(`(mv.from_project_id = $${params.length} OR mv.to_project_id = $${params.length})`);
    }
    if (status) {
      params.push(status);
      where.push(`mv.status = $${params.length}`);
    }
    if (Number.isInteger(lotId)) {
      params.push(lotId);
      where.push(`mv.lot_id = $${params.length}`);
    }
    if (Number.isInteger(materialId)) {
      params.push(materialId);
      where.push(`mv.material_id = $${params.length}`);
    }

    params.push(pageSize, offset);
    const r = await pool.query(
      `SELECT
         mv.*,
         m.name AS material_name,
         m.unit AS material_unit,
         l.asset_class,
         l.acquisition_type,
         l.purchase_project_id,
         fp.name AS from_project_name,
         tp.name AS to_project_name,
         COUNT(*) OVER()::int AS total_count
       FROM pm_material_movements mv
       JOIN pm_materials m ON m.id = mv.material_id
       JOIN pm_material_lots l ON l.id = mv.lot_id
       LEFT JOIN pm_projects fp ON fp.id = mv.from_project_id
       LEFT JOIN pm_projects tp ON tp.id = mv.to_project_id
       WHERE ${where.join(' AND ')}
       ORDER BY mv.dispatch_date DESC, mv.id DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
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
    const lotId = Number(b.lot_id);
    const qty = Number(b.quantity_dispatched || b.quantity);
    const fromType = String(b.from_location_type || '').trim();
    const toType = String(b.to_location_type || '').trim();
    const fromProjectId = b.from_project_id ? Number(b.from_project_id) : null;
    const toProjectId = b.to_project_id ? Number(b.to_project_id) : null;
    const dispatchDate = b.dispatch_date;

    if (
      !Number.isInteger(lotId) ||
      !Number.isFinite(qty) ||
      qty <= 0 ||
      !['warehouse', 'project'].includes(fromType) ||
      !['warehouse', 'project'].includes(toType) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(dispatchDate || '')
    ) {
      return NextResponse.json({ success: false, error: 'Invalid movement parameters' }, { status: 400 });
    }
    if (fromType === 'project' && !Number.isInteger(fromProjectId)) {
      return NextResponse.json({ success: false, error: 'from_project_id is required' }, { status: 400 });
    }
    if (toType === 'project' && !Number.isInteger(toProjectId)) {
      return NextResponse.json({ success: false, error: 'to_project_id is required' }, { status: 400 });
    }
    if (fromType === toType && fromProjectId === toProjectId) {
      return NextResponse.json({ success: false, error: 'Source and destination must differ' }, { status: 400 });
    }

    const authProjectId = fromProjectId || toProjectId;
    const auth = await assertAgentAccess(req, authProjectId, 'construction');
    if (!auth.allowed) return auth.response;

    const c = await pool.connect();
    try {
      await c.query('BEGIN');
      const actor = actorFromAdmin(auth.user || auth.agent);

      const lotRes = await c.query(
        `SELECT * FROM pm_material_lots WHERE id = $1 AND NOT is_deleted FOR UPDATE`,
        [lotId]
      );
      const lot = lotRes.rows[0];
      if (!lot) {
        throw new Error('Lot not found');
      }

      const available = await getLotBalance(c, lotId, fromType, fromType === 'project' ? fromProjectId : null);
      if (available + 0.0001 < qty) {
        throw new Error(`Insufficient quantity at source. Available: ${available}`);
      }

      // Hold stock at source until destination confirms receipt.
      await adjustLotBalance(c, {
        lotId,
        locationType: fromType,
        projectId: fromType === 'project' ? fromProjectId : null,
        delta: -qty,
      });

      // Warehouse returns can be confirmed in the same step (kitna return aaya).
      const autoConfirm = b.auto_confirm === true || b.auto_confirm === 'true' || toType === 'warehouse';
      let qtyReceived = null;
      let status = 'dispatched';
      let receivedBy = null;
      let receivedDate = null;

      if (autoConfirm) {
        qtyReceived = b.quantity_received !== undefined && b.quantity_received !== ''
          ? Number(b.quantity_received)
          : qty;
        if (!Number.isFinite(qtyReceived) || qtyReceived < 0) {
          throw new Error('quantity_received is invalid');
        }
        if (qtyReceived - qty > 0.0001) {
          throw new Error('Received quantity cannot exceed dispatched quantity');
        }
        status = qtyReceived + 0.0001 < qty ? 'short' : 'confirmed';
        receivedBy = b.received_by || b.issued_by || null;
        receivedDate = b.received_date || dispatchDate;

        if (qtyReceived > 0) {
          await adjustLotBalance(c, {
            lotId,
            locationType: toType,
            projectId: toType === 'project' ? toProjectId : null,
            delta: qtyReceived,
          });
        }
      }

      const mvRes = await c.query(
        `INSERT INTO pm_material_movements(
           lot_id, material_id, from_location_type, from_project_id,
           to_location_type, to_project_id, quantity_dispatched, quantity_received, status,
           issued_by, loaded_by, received_by, dispatch_date, received_date, note, created_by
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
         RETURNING *`,
        [
          lotId,
          lot.material_id,
          fromType,
          fromType === 'project' ? fromProjectId : null,
          toType,
          toType === 'project' ? toProjectId : null,
          qty,
          qtyReceived,
          status,
          b.issued_by || null,
          b.loaded_by || null,
          receivedBy,
          dispatchDate,
          receivedDate,
          b.note || null,
          actor,
        ]
      );
      const movement = mvRes.rows[0];

      if (autoConfirm && qtyReceived != null && Number((qty - qtyReceived).toFixed(3)) > 0) {
        const shortQty = Number((qty - qtyReceived).toFixed(3));
        await c.query(
          `INSERT INTO pm_material_losses(
             lot_id, material_id, project_id, location_type, loss_type, quantity,
             loss_date, reported_by, note, movement_id, created_by
           ) VALUES ($1,$2,$3,'project','missing',$4,$5,$6,$7,$8,$9)`,
          [
            lotId,
            lot.material_id,
            fromProjectId || toProjectId,
            shortQty,
            receivedDate || dispatchDate,
            receivedBy,
            `Shortage on return/movement #${movement.id}: dispatched ${qty}, received ${qtyReceived}`,
            movement.id,
            actor,
          ]
        );
      }

      await writePmPhase2Audit(c, 'pm_material_movements', movement.id, 'created', actor, null, movement);
      await c.query('COMMIT');
      return NextResponse.json({ success: true, data: movement }, { status: 201 });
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
