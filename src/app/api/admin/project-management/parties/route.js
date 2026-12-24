import { readListQuery, queryList, containsPattern } from '@/lib/list-query';
import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireRole, unauthorized } from '@/lib/auth';
import { requirePmAccess } from '@/lib/project-management';
import { ensureProjectManagementSchema, actorFromAdmin, writePmAudit } from '@/lib/project-management';

export async function GET(req) {
  const admin = await requirePmAccess(req); if (!admin) return unauthorized();
  try {
    await ensureProjectManagementSchema();
    const { searchParams } = new URL(req.url);
    const query = readListQuery(searchParams, { sorts: { created_at: 'p.created_at', name: 'p.name' }, defaultLimit: 25 });
    const isAgent = admin.role === 'agent';
    const scopeParams = isAgent ? [admin.id] : [];
    const scope = isAgent ? `EXISTS (
      SELECT 1 FROM pm_projects pr JOIN pm_project_agents pa ON pa.project_id = pr.id
      WHERE pr.party_id = p.id AND pa.agent_id = $1
    )` : 'TRUE';
    const token = `$${scopeParams.length + 1}`;
    const result = await queryList(pool, {
      from: 'pm_parties p', select: 'p.id, p.name, p.phone, p.email, p.gst_no, p.address, p.created_at',
      scope, scopeParams, query, tieBreaker: 'p.id',
      filters: query.search ? [`(p.name ILIKE ${token} OR p.phone ILIKE ${token} OR p.email ILIKE ${token})`] : [],
      filterParams: query.search ? [containsPattern(query.search)] : [],
    });
    if (searchParams.get('lite') !== '1' && result.data.length) {
      const totals = await pool.query(`SELECT pr.party_id, COUNT(*)::int AS project_count,
        COALESCE(SUM(pr.contract_value), 0) AS total_contract_value,
        COALESCE(SUM(pay.received), 0) AS total_received
        FROM pm_projects pr
        LEFT JOIN LATERAL (SELECT SUM(amount) AS received FROM pm_party_payments
          WHERE project_id = pr.id AND NOT is_deleted) pay ON TRUE
        WHERE pr.party_id = ANY($1::bigint[])
          ${isAgent ? 'AND EXISTS (SELECT 1 FROM pm_project_agents pa WHERE pa.project_id = pr.id AND pa.agent_id = $2)' : ''}
        GROUP BY pr.party_id`, isAgent ? [result.data.map((r) => r.id), admin.id] : [result.data.map((r) => r.id)]);
      const byParty = new Map(totals.rows.map((r) => [String(r.party_id), r]));
      const hasPayments = admin.role === 'admin' || admin.role === 'site_supervisor' || (admin.specializations || []).includes('payments');
      result.data = result.data.map((row) => {
        const t = byParty.get(String(row.id)) || {};
        return { ...row, project_count: Number(t.project_count || 0),
          total_contract_value: hasPayments ? Number(t.total_contract_value || 0) : null,
          total_received: hasPayments ? Number(t.total_received || 0) : null,
          total_pending: hasPayments ? Number(t.total_contract_value || 0) - Number(t.total_received || 0) : null };
      });
    }
    return NextResponse.json({ success: true, ...result }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) { return NextResponse.json({ success:false, error:error.message || 'Could not load parties' }, { status: error.status === 400 ? 400 : 500 }); }
}

export async function POST(req) {
  const admin = await requirePmAccess(req); if (!admin) return unauthorized();
  if (admin.role === 'agent') {
    return NextResponse.json({ success: false, error: 'Unauthorized: Agents cannot create parties' }, { status: 403 });
  }
  try {
    await ensureProjectManagementSchema(); const body = await req.json(); const name = String(body.name || '').trim();
    if (!name) return NextResponse.json({ success:false, error:'Party name is required' }, {status:400});
    const client = await pool.connect(); try { await client.query('BEGIN');
      let result;
      let existingPartyRes;
      let is_existing = false;

      if (body.phone && body.phone.trim()) {
        existingPartyRes = await client.query(
          `SELECT * FROM pm_parties WHERE phone = $1 LIMIT 1`,
          [body.phone.trim()]
        );
      }

      if (!existingPartyRes || existingPartyRes.rows.length === 0) {
        existingPartyRes = await client.query(
          `SELECT * FROM pm_parties WHERE name ILIKE $1 LIMIT 1`,
          [name]
        );
      }

      if (existingPartyRes && existingPartyRes.rows.length > 0) {
        result = existingPartyRes;
        is_existing = true;
      } else {
        result = await client.query(`INSERT INTO pm_parties(name,phone,email,gst_no,address) VALUES($1,$2,$3,$4,$5) RETURNING *`, [name, body.phone?.trim() || null, body.email?.trim() || null, body.gst_no?.trim() || null, body.address?.trim() || null]);
        await writePmAudit(client,'party',result.rows[0].id,'created',actorFromAdmin(admin),null,result.rows[0]); 
      }
      
      await client.query('COMMIT');
      return NextResponse.json({success:true, data:result.rows[0], is_existing},{status:201});
    } catch(error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); }
  } catch(error) { return NextResponse.json({success:false,error:error.message || 'Could not create party'},{status:500}); }
}
