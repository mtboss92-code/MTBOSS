import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import {
  actorFromAdmin,
  assertAgentAccess,
  pageParams,
  writePmPhase2Audit,
} from '@/lib/project-management';
import {
  LOSS_TYPES,
  adjustLotBalance,
  ensureAssetInventorySchema,
  getLotBalance,
} from '@/lib/asset-inventory';

export async function GET(req) {
  try {
    await ensureAssetInventorySchema();
    const s = new URL(req.url).searchParams;
    const { page, pageSize, offset } = pageParams(s);
    const projectId = s.get('projectId') ? Number(s.get('projectId')) : null;
    const lotId = s.get('lotId') ? Number(s.get('lotId')) : null;
    const materialId = s.get('materialId') ? Number(s.get('materialId')) : null;

    const auth = await assertAgentAccess(req, Number.isInteger(projectId) ? projectId : null, 'construction');
    if (!auth.allowed) return auth.response;

    const params = [];
    const where = ['NOT ls.is_deleted'];
    if (Number.isInteger(projectId)) {
      params.push(projectId);
      where.push(`ls.project_id = $${params.length}`);
    }
    if (Number.isInteger(lotId)) {
      params.push(lotId);
      where.push(`ls.lot_id = $${params.length}`);
    }
    if (Number.isInteger(materialId)) {
      params.push(materialId);
      where.push(`ls.material_id = $${params.length}`);
    }

    params.push(pageSize, offset);
    const r = await pool.query(
      `SELECT
         ls.*,
         m.name AS material_name,
         m.unit AS material_unit,
         l.asset_class,
         l.acquisition_type,
         p.name AS project_name,
         COUNT(*) OVER()::int AS total_count
       FROM pm_material_losses ls
       JOIN pm_materials m ON m.id = ls.material_id
       JOIN pm_material_lots l ON l.id = ls.lot_id
       LEFT JOIN pm_projects p ON p.id = ls.project_id
       WHERE ${where.join(' AND ')}
       ORDER BY ls.loss_date DESC, ls.id DESC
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
    const qty = Number(b.quantity);
    const lossType = String(b.loss_type || '').trim();
    const locationType = String(b.location_type || 'project').trim();
    const projectId = b.project_id ? Number(b.project_id) : null;
    const lossDate = b.loss_date;

    if (
      !Number.isInteger(lotId) ||
      !Number.isFinite(qty) ||
      qty <= 0 ||
      !LOSS_TYPES.includes(lossType) ||
      !['warehouse', 'project'].includes(locationType) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(lossDate || '')
    ) {
      return NextResponse.json({ success: false, error: 'Invalid loss parameters' }, { status: 400 });
    }
    if (locationType === 'project' && !Number.isInteger(projectId)) {
      return NextResponse.json({ success: false, error: 'project_id is required' }, { status: 400 });
    }

    const auth = await assertAgentAccess(req, projectId, 'construction');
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
      if (!lot) throw new Error('Lot not found');

      const available = await getLotBalance(
        c,
        lotId,
        locationType,
        locationType === 'project' ? projectId : null
      );
      if (available + 0.0001 < qty) {
        throw new Error(`Insufficient quantity at location. Available: ${available}`);
      }

      await adjustLotBalance(c, {
        lotId,
        locationType,
        projectId: locationType === 'project' ? projectId : null,
        delta: -qty,
      });

      const lossRes = await c.query(
        `INSERT INTO pm_material_losses(
           lot_id, material_id, project_id, location_type, loss_type, quantity,
           loss_date, reported_by, note, created_by
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         RETURNING *`,
        [
          lotId,
          lot.material_id,
          locationType === 'project' ? projectId : null,
          locationType,
          lossType,
          qty,
          lossDate,
          b.reported_by || null,
          b.note || null,
          actor,
        ]
      );

      await writePmPhase2Audit(c, 'pm_material_losses', lossRes.rows[0].id, 'created', actor, null, lossRes.rows[0]);
      await c.query('COMMIT');
      return NextResponse.json({ success: true, data: lossRes.rows[0] }, { status: 201 });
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
