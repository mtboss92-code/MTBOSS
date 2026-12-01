import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import {
  actorFromAdmin,
  assertAgentAccess,
  writePmPhase2Audit,
} from '@/lib/project-management';
import {
  adjustLotBalance,
  ensureAssetInventorySchema,
} from '@/lib/asset-inventory';

export async function PATCH(req, { params }) {
  try {
    await ensureAssetInventorySchema();
    const id = Number((await params)?.id);
    if (!Number.isInteger(id)) {
      return NextResponse.json({ success: false, error: 'Invalid movement id' }, { status: 400 });
    }

    const b = await req.json();
    const action = String(b.action || 'confirm').trim();
    const qtyReceived = Number(b.quantity_received);
    const receivedDate = b.received_date || new Date().toISOString().slice(0, 10);

    const c = await pool.connect();
    try {
      await c.query('BEGIN');
      const existing = await c.query(
        `SELECT * FROM pm_material_movements WHERE id = $1 AND NOT is_deleted FOR UPDATE`,
        [id]
      );
      const mv = existing.rows[0];
      if (!mv) {
        await c.query('ROLLBACK');
        return NextResponse.json({ success: false, error: 'Movement not found' }, { status: 404 });
      }
      if (mv.status !== 'dispatched') {
        await c.query('ROLLBACK');
        return NextResponse.json({ success: false, error: 'Movement already confirmed' }, { status: 400 });
      }

      const authProjectId = mv.to_project_id || mv.from_project_id;
      const auth = await assertAgentAccess(req, authProjectId, 'construction');
      if (!auth.allowed) {
        await c.query('ROLLBACK');
        return auth.response;
      }

      const actor = actorFromAdmin(auth.user || auth.agent);

      if (action === 'cancel') {
        // Return held stock to source.
        await adjustLotBalance(c, {
          lotId: mv.lot_id,
          locationType: mv.from_location_type,
          projectId: mv.from_project_id,
          delta: Number(mv.quantity_dispatched),
        });
        const cancelled = await c.query(
          `UPDATE pm_material_movements
           SET is_deleted = TRUE, updated_at = NOW(), note = COALESCE(note, '') || ' [cancelled]'
           WHERE id = $1
           RETURNING *`,
          [id]
        );
        await writePmPhase2Audit(c, 'pm_material_movements', id, 'cancelled', actor, mv, cancelled.rows[0]);
        await c.query('COMMIT');
        return NextResponse.json({ success: true, data: cancelled.rows[0] });
      }

      if (!Number.isFinite(qtyReceived) || qtyReceived < 0) {
        throw new Error('quantity_received is required');
      }
      if (qtyReceived - Number(mv.quantity_dispatched) > 0.0001) {
        throw new Error('Received quantity cannot exceed dispatched quantity');
      }

      const shortQty = Number((Number(mv.quantity_dispatched) - qtyReceived).toFixed(3));
      const status = shortQty > 0 ? 'short' : 'confirmed';

      if (qtyReceived > 0) {
        await adjustLotBalance(c, {
          lotId: mv.lot_id,
          locationType: mv.to_location_type,
          projectId: mv.to_project_id,
          delta: qtyReceived,
        });
      }

      if (shortQty > 0) {
        await c.query(
          `INSERT INTO pm_material_losses(
             lot_id, material_id, project_id, location_type, loss_type, quantity,
             loss_date, reported_by, note, movement_id, created_by
           ) VALUES ($1,$2,$3,'project','missing',$4,$5,$6,$7,$8,$9)`,
          [
            mv.lot_id,
            mv.material_id,
            mv.to_project_id || mv.from_project_id,
            shortQty,
            receivedDate,
            b.received_by || null,
            `Shortage on movement #${mv.id}: dispatched ${mv.quantity_dispatched}, received ${qtyReceived}`,
            mv.id,
            actor,
          ]
        );
      }

      const updated = await c.query(
        `UPDATE pm_material_movements
         SET quantity_received = $1,
             status = $2,
             received_by = $3,
             received_date = $4,
             receipt_photo_url = COALESCE($5, receipt_photo_url),
             receipt_photo_filename = COALESCE($6, receipt_photo_filename),
             note = COALESCE($7, note),
             updated_at = NOW()
         WHERE id = $8
         RETURNING *`,
        [
          qtyReceived,
          status,
          b.received_by || null,
          receivedDate,
          b.receipt_photo_url || null,
          b.receipt_photo_filename || null,
          b.note || null,
          id,
        ]
      );

      await writePmPhase2Audit(c, 'pm_material_movements', id, 'confirmed', actor, mv, updated.rows[0]);
      await c.query('COMMIT');
      return NextResponse.json({ success: true, data: updated.rows[0] });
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
