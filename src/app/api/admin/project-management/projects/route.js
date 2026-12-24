import { readListQuery, queryList, containsPattern, ListQueryError } from '@/lib/list-query';
import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireRole, unauthorized } from '@/lib/auth';
import { requirePmAccess } from '@/lib/project-management';
import { ensureProjectManagementPhase5Schema, actorFromAdmin, writePmAudit } from '@/lib/project-management';
import { recomputeProjectBenchmark } from '@/lib/pm-benchmarks';

function projectValues(body) {
  const name = String(body.name || '').trim();
  const partyId = Number(body.party_id);
  const contract = Number(body.contract_value);
  const startDate = body.start_date || new Date().toISOString().slice(0, 10);
  if (!name || !Number.isInteger(partyId) || !Number.isFinite(contract) || contract < 0) return null;
  const area = body.built_up_area === '' || body.built_up_area == null ? null : Number(body.built_up_area);
  if (area !== null && (!Number.isFinite(area) || area < 0)) return null;
  const status = String(body.status || 'running');
  if (!['running', 'completed', 'on_hold'].includes(status)) return null;

  const projectType = body.project_type || null;
  const floors = body.floors ? Number(body.floors) : null;
  const qualityTier = body.quality_tier || null;
  const city = body.city?.trim() || null;
  const foundationType = body.foundation_type?.trim() || null;
  const includeInBenchmark = Boolean(body.include_in_benchmark);
  const completedDate = body.completed_date || null;
  const progressPercent = Number(body.progress_percent || 0);

  return [
    partyId,
    name,
    body.site_address?.trim() || null,
    startDate,
    body.expected_end_date || null,
    contract,
    area,
    status,
    projectType,
    floors,
    qualityTier,
    city,
    foundationType,
    includeInBenchmark,
    completedDate,
    progressPercent,
  ];
}

export async function GET(req) {
  const admin = await requirePmAccess(req);
  if (!admin) return unauthorized();
  try {
    await ensureProjectManagementPhase5Schema();
    const { searchParams } = new URL(req.url);
    const query = readListQuery(searchParams, { sorts: { created_at: 'p.created_at', name: 'p.name', start_date: 'p.start_date', status: 'p.status' }, defaultLimit: 25 });
    const partyId = searchParams.get('partyId');
    const status = searchParams.get('status') || 'all';
    if (partyId && !/^[1-9]\d*$/.test(partyId)) throw new ListQueryError('Invalid party');
    if (!['all', 'running', 'completed', 'on_hold'].includes(status)) throw new ListQueryError('Invalid status');
    const isAgent = admin.role === 'agent';
    const scopeParams = isAgent ? [admin.id] : [];
    const scope = isAgent ? 'EXISTS (SELECT 1 FROM pm_project_agents pa WHERE pa.project_id = p.id AND pa.agent_id = $1)' : 'TRUE';
    const values = [];
    const filters = [];
    const bind = (value) => { values.push(value); return `$${scopeParams.length + values.length}`; };
    if (partyId) filters.push(`p.party_id = ${bind(partyId)}::bigint`);
    if (status !== 'all') filters.push(`p.status = ${bind(status)}`);
    if (query.search) { const token = bind(containsPattern(query.search)); filters.push(`(p.name ILIKE ${token} OR p.site_address ILIKE ${token})`); }
    const result = await queryList(pool, { from: 'pm_projects p JOIN pm_parties pt ON pt.id = p.party_id', select: 'p.*, pt.name AS party_name',
      scope, scopeParams, filters, filterParams: values, query, tieBreaker: 'p.id' });
    const hasPayments = admin.role === 'admin' || admin.role === 'site_supervisor' || (admin.specializations || []).includes('payments');
    const totals = hasPayments && result.data.length ? (await pool.query('SELECT project_id, SUM(amount) AS received FROM pm_party_payments WHERE NOT is_deleted AND project_id = ANY($1::bigint[]) GROUP BY project_id', [result.data.map((p) => p.id)])).rows : [];
    const byProject = new Map(totals.map((row) => [String(row.project_id), Number(row.received)]));
    result.data = result.data.map((p) => ({ ...p, contract_value: hasPayments ? p.contract_value : null,
      received: hasPayments ? (byProject.get(String(p.id)) || 0) : null,
      pending: hasPayments ? Number(p.contract_value) - (byProject.get(String(p.id)) || 0) : null }));
    return NextResponse.json({ success: true, ...result }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.status === 400 ? error.message : 'Could not load projects' }, { status: error.status === 400 ? 400 : 500 });
  }
}

export async function POST(req) {
  const admin = await requirePmAccess(req);
  if (!admin) return unauthorized();
  if (admin.role === 'agent') {
    return NextResponse.json({ success: false, error: 'Unauthorized: Agents cannot create projects (admin only)' }, { status: 403 });
  }
  try {
    await ensureProjectManagementPhase5Schema();
    const values = projectValues(await req.json());
    if (!values) return NextResponse.json({ success: false, error: 'Provide valid project details' }, { status: 400 });

    const client = await pool.connect();
    let newProject;
    try {
      await client.query('BEGIN');
      const result = await client.query(
        `INSERT INTO pm_projects(
           party_id, name, site_address, start_date, expected_end_date, contract_value, built_up_area, status,
           project_type, floors, quality_tier, city, foundation_type, include_in_benchmark, completed_date, progress_percent
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
         RETURNING *`,
        values
      );
      newProject = result.rows[0];
      await writePmAudit(client, 'project', newProject.id, 'created', actorFromAdmin(admin), null, newProject);
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

    // Automatically trigger benchmark calculation
    try {
      await recomputeProjectBenchmark(newProject.id);
    } catch (e) {
      console.warn('Initial benchmark computation failed:', e.message);
    }

    return NextResponse.json({ success: true, data: newProject }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message || 'Could not create project' }, { status: 500 });
  }
}
