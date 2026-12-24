import { readListQuery, queryList, containsPattern, ListQueryError, listDate } from '@/lib/list-query';
import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { ensureProjectManagementSchema, actorFromAdmin, writePmPhase2Audit, assertAgentAccess } from '@/lib/project-management';

export async function GET(req) {
  try {
    await ensureProjectManagementSchema();
    const s = new URL(req.url).searchParams;
    const query = readListQuery(s, { sorts: { commission_date: 'commission_date', person_name: 'person_name', amount: 'amount', created_at: 'created_at' }, defaultSort: 'commission_date', defaultLimit: 25 });
    const projectId = Number(s.get('projectId'));

    if (!Number.isSafeInteger(projectId) || projectId < 1) {
      return NextResponse.json({ success: false, error: 'projectId is required' }, { status: 400 });
    }

    const auth = await assertAgentAccess(req, projectId, null);
    if (!auth.allowed) return auth.response;

    const startDate = listDate(s.get('startDate'), 'start date');
    const endDate = listDate(s.get('endDate'), 'end date');
    if (startDate && endDate && startDate > endDate) throw new ListQueryError('Invalid date range');
    const search = query.search;

    let where = 'project_id = $1 AND NOT is_deleted';
    const params = [projectId];

    if (startDate) {
      params.push(startDate);
      where += ` AND commission_date >= $${params.length}`;
    }
    if (endDate) {
      params.push(endDate);
      where += ` AND commission_date <= $${params.length}`;
    }
    if (search) {
      params.push(containsPattern(search));
      where += ` AND (person_name ILIKE $${params.length} OR note ILIKE $${params.length} OR created_by ILIKE $${params.length})`;
    }

    const result = await queryList(pool, {
      from: 'pm_commissions', select: 'id, project_id, person_name, amount, commission_date, note, created_by, created_at',
      scope: 'project_id = $1 AND NOT is_deleted', scopeParams: [projectId],
      filters: [where], filterParams: params.slice(1), query,
    });
    const summary = await pool.query(`SELECT COALESCE(SUM(amount), 0) AS total_amount FROM pm_commissions WHERE ${where}`, params);
    return NextResponse.json({ success: true, ...result, summary: { totalAmount: Number(summary.rows[0]?.total_amount || 0) } }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (e) {
    return NextResponse.json({ success: false, error: e.status === 400 ? e.message : 'Could not load commissions' }, { status: e.status === 400 ? 400 : 500 });
  }
}

export async function POST(req) {
  try {
    await ensureProjectManagementSchema();
    const b = await req.json();
    const p = Number(b.project_id);
    const amt = Number(b.amount);
    const personName = String(b.person_name || '').trim();
    const dateStr = String(b.commission_date || '').trim();

    if (
      !Number.isInteger(p) ||
      !Number.isFinite(amt) ||
      amt <= 0 ||
      !personName ||
      !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)
    ) {
      return NextResponse.json({ success: false, error: 'Invalid commission parameters' }, { status: 400 });
    }

    const auth = await assertAgentAccess(req, p, null);
    if (!auth.allowed) return auth.response;

    const c = await pool.connect();
    try {
      await c.query('BEGIN');
      const actor = actorFromAdmin(auth.user);

      const r = await c.query(
        `INSERT INTO pm_commissions(
           project_id, person_name, amount, commission_date, note, created_by
         ) VALUES ($1,$2,$3,$4,$5,$6)
         RETURNING *`,
        [p, personName.slice(0, 150), amt, dateStr, b.note ? String(b.note).trim() : null, actor]
      );

      await writePmPhase2Audit(c, 'pm_commissions', r.rows[0].id, 'created', actor, null, r.rows[0]);
      await c.query('COMMIT');

      return NextResponse.json({ success: true, data: r.rows[0] }, { status: 201 });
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
