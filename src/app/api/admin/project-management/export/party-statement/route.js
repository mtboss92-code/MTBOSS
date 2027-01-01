import pool from '@/lib/db';
import { requireRole, unauthorized } from '@/lib/auth';
import { requirePmAccess } from '@/lib/project-management';
import { ensureProjectManagementPhase4Schema } from '@/lib/project-management';
import { xlsxResponse, pdfHtmlResponse, inr, ddmmyyyy, tableHtml, escHtml } from '@/lib/pm-export';

const MAX_ROWS = 50_000;

export async function GET(req) {
  const admin = await requirePmAccess(req);
  if (!admin) return unauthorized();
  try {
    await ensureProjectManagementPhase4Schema();
    const sp = new URL(req.url).searchParams;
    const projectId = Number(sp.get('projectId'));
    const partyId = Number(sp.get('partyId'));
    const format  = sp.get('format') || 'xlsx';
    const byParty = Number.isInteger(partyId) && partyId > 0;
    if (!byParty && (!Number.isInteger(projectId) || projectId <= 0))
      return new Response(JSON.stringify({ success: false, error: 'projectId or partyId required' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

    const isAgent = admin.role === 'agent';
    const agentId = admin.id;

    const projectQuery = byParty ? await pool.query(`
      WITH allowed_projects AS (
        SELECT p.* FROM pm_projects p
        ${isAgent ? 'JOIN pm_project_agents assigned ON assigned.project_id = p.id AND assigned.agent_id = $2' : ''}
        WHERE p.party_id = $1
      ), rcv AS (
        SELECT project_id, SUM(amount) AS received FROM pm_party_payments
        WHERE NOT is_deleted GROUP BY project_id
      )
      SELECT p.*, pa.name AS party_name, pa.phone, pa.email, pa.gst_no, pa.address,
             COALESCE(rcv.received, 0) AS received,
             p.contract_value - COALESCE(rcv.received, 0) AS pending
      FROM allowed_projects p JOIN pm_parties pa ON pa.id = p.party_id
      LEFT JOIN rcv ON rcv.project_id = p.id
      ORDER BY p.start_date DESC LIMIT $${isAgent ? 3 : 2}
    `, isAgent ? [partyId, agentId, MAX_ROWS] : [partyId, MAX_ROWS]) : await pool.query(`
      SELECT p.*, pa.name AS party_name, pa.phone, pa.email, pa.gst_no, pa.address,
             COALESCE(SUM(pp.amount) FILTER (WHERE NOT pp.is_deleted), 0) AS received,
             p.contract_value - COALESCE(SUM(pp.amount) FILTER (WHERE NOT pp.is_deleted), 0) AS pending
      FROM pm_projects p
      JOIN pm_parties pa ON pa.id = p.party_id
      ${isAgent ? 'JOIN pm_project_agents assigned ON assigned.project_id = p.id AND assigned.agent_id = $2' : ''}
      LEFT JOIN pm_party_payments pp ON pp.project_id = p.id
      WHERE p.id = $1
      GROUP BY p.id, pa.id
    `, isAgent ? [projectId, agentId] : [projectId]);
    if (!projectQuery.rows.length) return new Response(byParty ? 'Party not found or access denied' : 'Project not found or access denied', { status: isAgent ? 403 : 404 });
    const project = projectQuery.rows[0];
    const party = { name: project.party_name, phone: project.phone, email: project.email, gst_no: project.gst_no, address: project.address };
    const projects = projectQuery.rows;
    const payments = (await pool.query(`
      SELECT pp.*, p.name AS project_name
      FROM pm_party_payments pp JOIN pm_projects p ON p.id = pp.project_id
      ${isAgent ? 'JOIN pm_project_agents assigned_payment ON assigned_payment.project_id = p.id AND assigned_payment.agent_id = $3' : ''}
      WHERE ${byParty ? 'p.party_id = $1' : 'pp.project_id = $1'} AND NOT pp.is_deleted
      ORDER BY pp.payment_date DESC LIMIT $2
    `, isAgent ? [byParty ? partyId : projectId, MAX_ROWS, agentId] : [byParty ? partyId : projectId, MAX_ROWS])).rows;

    const title = `Party Payment Statement — ${party.name}`;
    const filename = byParty ? `mtboss_party_statement_${partyId}` : `mtboss_party_statement_project_${projectId}`;

    if (format === 'xlsx') {
      const rows = [
        ['MT BOSS'], [`${title}`], [`Generated: ${ddmmyyyy(new Date())}`], [],
        ['Party Details'],
        ['Name', party.name || ''],
        ['Phone', party.phone || ''],
        ['Email', party.email || ''],
        ['GST', party.gst_no || ''],
        ['Address', party.address || ''],
        [],
        ['Project Summary'],
        ['Project', 'Status', 'Start Date', 'Contract Value', 'Received', 'Pending'],
        ...projects.map(r => [r.name, r.status, ddmmyyyy(r.start_date), Number(r.contract_value), Number(r.received), Number(r.pending)]),
        ['', '', 'Totals',
          projects.reduce((s,r) => s+Number(r.contract_value),0),
          projects.reduce((s,r) => s+Number(r.received),0),
          projects.reduce((s,r) => s+Number(r.pending),0),
        ],
        [],
        ['Payment History'],
        ['Date', 'Project', 'Amount', 'Mode', 'Note', 'Transaction Ref', 'Client Email'],
        ...payments.map(r => [ddmmyyyy(r.payment_date), r.project_name, Number(r.amount), r.mode||'', r.note||'', r.transaction_reference||'', r.client_email||'']),
      ];
      return xlsxResponse(rows.slice(0, MAX_ROWS), filename);
    }

    const projCols = [
      { key:'name', label:'Project' }, { key:'status', label:'Status' }, { key:'start', label:'Start Date' },
      { key:'contract', label:'Contract', num:true }, { key:'received', label:'Received', num:true }, { key:'pending', label:'Pending', num:true },
    ];
    const projRows = projects.map(r => ({ name:r.name, status:r.status, start:ddmmyyyy(r.start_date),
      contract:inr(r.contract_value), received:inr(r.received), pending:inr(r.pending) }));
    const projTotals = { name:'', status:'', start:'Total',
      contract: inr(projects.reduce((s,r)=>s+Number(r.contract_value),0)),
      received: inr(projects.reduce((s,r)=>s+Number(r.received),0)),
      pending:  inr(projects.reduce((s,r)=>s+Number(r.pending),0)),
    };
    const payCols = [
      { key:'date', label:'Date' }, { key:'project', label:'Project' },
      { key:'amount', label:'Amount', num:true }, { key:'mode', label:'Mode' }, { key:'note', label:'Note' }, { key:'ref', label:'Ref' }, { key:'email', label:'Client Email' },
    ];
    const payRows = payments.map(r => ({ date:ddmmyyyy(r.payment_date), project:r.project_name, amount:inr(r.amount), mode:r.mode||'—', note:r.note||'—', ref:r.transaction_reference||'—', email:r.client_email||'—' }));

    const html = `
<p><b>Party:</b> ${escHtml(party.name)}&nbsp;&nbsp;<b>Phone:</b> ${escHtml(party.phone||'—')}&nbsp;&nbsp;<b>Email:</b> ${escHtml(party.email||'—')}<br/><b>GST:</b> ${escHtml(party.gst_no||'—')}<br/><b>Address:</b> ${escHtml(party.address||'—')}</p>
<h2>Project Summary</h2>${tableHtml(projCols, projRows, projTotals)}
<h2>Payment History</h2>${tableHtml(payCols, payRows)}`;
    return pdfHtmlResponse(title, byParty ? `Party: ${party.name}` : `Project: ${project.name} · Party: ${party.name}`, html, filename, { company: 'MT BOSS', logoUrl: '/logo.png' });
  } catch (e) {
    return new Response(JSON.stringify({ success:false, error:e.message }), { status:500, headers:{'Content-Type':'application/json'} });
  }
}
