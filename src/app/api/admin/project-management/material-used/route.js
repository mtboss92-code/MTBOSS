import { readListQuery, queryList, ListQueryError, listDate } from '@/lib/list-query';
import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { ensureProjectManagementSchema, actorFromAdmin, writePmPhase2Audit, assertAgentAccess } from '@/lib/project-management';

export async function GET(req) {
  try {
    await ensureProjectManagementSchema();
    const s = new URL(req.url).searchParams;
    const query = readListQuery(s, { sorts: { used_date: 'u.used_date', material_name: 'm.name', quantity: 'u.quantity', created_at: 'u.created_at' }, defaultSort: 'used_date', defaultLimit: 25 });
    const projectId = Number(s.get('projectId'));

    if (!Number.isSafeInteger(projectId) || projectId < 1) {
      return NextResponse.json({ success: false, error: 'projectId is required' }, { status: 400 });
    }

    const auth = await assertAgentAccess(req, projectId, 'construction');
    if (!auth.allowed) return auth.response;

    const materialId = s.get('materialId') ? Number(s.get('materialId')) : null;
    const startDate = listDate(s.get('startDate'), 'start date');
    const endDate = listDate(s.get('endDate'), 'end date');
    if (startDate && endDate && startDate > endDate) throw new ListQueryError('Invalid date range');

    if (s.get('materialId') && (!Number.isSafeInteger(materialId) || materialId < 1)) throw new ListQueryError('Invalid material');
    let where = 'u.project_id = $1 AND NOT u.is_deleted';
    const params = [projectId];

    if (materialId) {
      params.push(materialId);
      where += ` AND u.material_id = $${params.length}`;
    }
    if (startDate) {
      params.push(startDate);
      where += ` AND u.used_date >= $${params.length}`;
    }
    if (endDate) {
      params.push(endDate);
      where += ` AND u.used_date <= $${params.length}`;
    }

    const result = await queryList(pool, { from: 'pm_material_used u JOIN pm_materials m ON m.id = u.material_id',
      select: "u.*, m.name AS material_name, COALESCE(u.unit, m.unit, 'units') AS material_unit",
      scope: 'u.project_id = $1 AND NOT u.is_deleted', scopeParams: [projectId],
      filters: [where], filterParams: params.slice(1), query, tieBreaker: 'u.id' });
    return NextResponse.json({ success: true, ...result }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (e) {
    return NextResponse.json({ success: false, error: e.status === 400 ? e.message : 'Could not load material usage' }, { status: e.status === 400 ? 400 : 500 });
  }
}

export async function POST(req) {
  try {
    await ensureProjectManagementSchema();
    const b = await req.json();
    const p = Number(b.project_id);
    const m = Number(b.material_id);
    const q = Number(b.quantity);
    const selectedUnit = b.unit ? String(b.unit).trim() : null;

    if (
      !Number.isInteger(p) ||
      !Number.isInteger(m) ||
      !Number.isFinite(q) ||
      q <= 0 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(b.used_date || '')
    ) {
      return NextResponse.json({ success: false, error: 'Invalid used entry' }, { status: 400 });
    }

    const auth = await assertAgentAccess(req, p, 'construction');
    if (!auth.allowed) return auth.response;

    const c = await pool.connect();
    try {
      await c.query('BEGIN');
      const actor = actorFromAdmin(auth.user);

      if (selectedUnit) {
        await c.query('UPDATE pm_materials SET unit = $1 WHERE id = $2 AND (unit IS NULL OR unit = \'\' OR unit <> $1)', [selectedUnit, m]);
      }

      // Check current stock
      const stockRes = await c.query(
        `SELECT
           COALESCE((SELECT SUM(quantity) FROM pm_material_received WHERE project_id = $1 AND material_id = $2 AND NOT is_deleted), 0) -
           COALESCE((SELECT SUM(quantity) FROM pm_material_used WHERE project_id = $1 AND material_id = $2 AND NOT is_deleted), 0) -
           COALESCE((SELECT SUM(quantity) FROM pm_material_adjustments WHERE project_id = $1 AND material_id = $2 AND NOT is_deleted), 0) AS current_stock`,
        [p, m]
      );
      const currentStock = Number(stockRes.rows[0]?.current_stock || 0);
      const isOverUsed = (currentStock - q) < 0;

      const r = await c.query(
        `INSERT INTO pm_material_used(
           project_id, material_id, quantity, used_date, used_for, note, created_by, over_used, unit
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         RETURNING *`,
        [p, m, q, b.used_date, b.used_for || null, b.note || null, actor, isOverUsed, selectedUnit]
      );

      await writePmPhase2Audit(c, 'pm_material_used', r.rows[0].id, 'created', actor, null, r.rows[0]);
      await c.query('COMMIT');

      return NextResponse.json({
        success: true,
        data: r.rows[0],
        over_used: isOverUsed,
        warning: isOverUsed ? `Warning: Stock is now negative (${(currentStock - q).toFixed(2)}). Entry marked as Over-used.` : null
      }, { status: 201 });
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
