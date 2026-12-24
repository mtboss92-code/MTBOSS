import assert from 'node:assert/strict';
import fs from 'node:fs';
import pool from '../src/lib/db.js';
import { listManagedBlogs } from '../src/lib/blog-list.js';
import { listSellerProducts } from '../src/lib/seller-product-list.js';
import { readListQuery, queryList } from '../src/lib/list-query.js';
import { listSeoPages } from '../src/lib/seo-landing-page.js';

const client = await pool.connect();
const checks = [];
try {
  await client.query('BEGIN READ ONLY');
  await client.query("SET LOCAL statement_timeout = '15s'");
  for (const params of ['page=999999&limit=10', 'search=zzzz_no_match_zzzz', 'search=%25&sort=title&order=asc', 'status=DRAFT&category=Guide']) {
    const result = await listManagedBlogs(client, new URLSearchParams(params), { admin: true });
    assert.ok(result.data.length <= result.pagination.limit);
    assert.ok(result.pagination.page <= result.pagination.totalPages);
  }
  checks.push('Blog combined filters, literal wildcard, empty results and page clamping');
  for (const role of ['vendor', 'supplier']) {
    const source = fs.readFileSync(`src/app/api/${role}/shop-products/route.js`, 'utf8');
    const authorizedSql = source.match(/listSellerProducts\(pool, [\s\S]*?, `(SELECT[\s\S]*?)`, \[/)?.[1];
    assert.ok(authorizedSql, 'Expected server-owned product SQL');
    const scopeParams = role === 'vendor' ? [-1] : [-1, ''];
    const result = await listSellerProducts(client, new URLSearchParams('search=sheet&approval_status=pending'), authorizedSql, scopeParams, { hasStatus: role === 'vendor' });
    assert.equal(result.pagination.totalRecords, 0);
    assert.equal(result.data.length, 0);
    checks.push(`${role}: inaccessible owner has no records or counts`);
  }
  const parties = await queryList(client, { from: 'pm_parties p', select: 'p.id, p.name', scope: 'EXISTS (SELECT 1 FROM pm_projects pr JOIN pm_project_agents pa ON pa.project_id = pr.id WHERE pr.party_id = p.id AND pa.agent_id = $1)', scopeParams: [-1], query: readListQuery(new URLSearchParams('page=999'), { sorts: { created_at: 'p.created_at' } }), tieBreaker: 'p.id' });
  assert.equal(parties.pagination.totalRecords, 0);
  checks.push('Party counts enforce agent assignment');
  const seo = await listSeoPages(client, { id: -1, permissions: ['seo.page.view'] }, { page: 999, search: 'steel' });
  assert.equal(seo.pagination.totalRecords, 0);
  assert.equal(seo.rows.length, 0);
  checks.push('SEO page counts enforce creator ownership');
  const commissions = await queryList(client, { from: 'pm_commissions', select: 'id, project_id, person_name, amount, commission_date, note, created_by, created_at', scope: 'project_id = $1 AND NOT is_deleted', scopeParams: [-1], query: readListQuery(new URLSearchParams(), { sorts: { created_at: 'created_at' } }) });
  assert.equal(commissions.pagination.totalRecords, 0);
  checks.push('Commission list SQL and empty project scope');
  const usage = await queryList(client, { from: 'pm_material_used u JOIN pm_materials m ON m.id = u.material_id', select: "u.*, m.name AS material_name, COALESCE(u.unit, m.unit, 'units') AS material_unit", scope: 'u.project_id = $1 AND NOT u.is_deleted', scopeParams: [-1], query: readListQuery(new URLSearchParams(), { sorts: { created_at: 'u.created_at' } }), tieBreaker: 'u.id' });
  assert.equal(usage.pagination.totalRecords, 0);
  checks.push('Material usage SQL and empty project scope');
  const usersSource = fs.readFileSync('src/app/api/admin/users/route.js', 'utf8');
  const usersCte = usersSource.match(/const UNIFIED_USERS_CTE = `([\s\S]*?)`;/)[1];
  const baseWhere = usersSource.match(/const baseWhere = `([\s\S]*?)`;/)[1].trim().replace(/^WHERE\s+/, '');
  const users = await queryList(client, { from: `(${usersCte} SELECT * FROM unified_users) u`, select: 'u.id, u.user_id',
    filters: [baseWhere, 'EXISTS (SELECT 1 FROM service_bookings sb WHERE sb.user_id = u.user_id) OR EXISTS (SELECT 1 FROM material_enquiries me WHERE me.user_id = u.user_id)'],
    filterParams: ['', 'all', '', null, null, 'all'], query: readListQuery(new URLSearchParams('limit=10'), { sorts: { created_at: 'u.created_at' } }), tieBreaker: 'u.id' });
  assert.ok(users.data.length <= 10);
  checks.push('Unified user list and has-orders filter execute with bound parameters');
  console.log(JSON.stringify({ success: true, checks }, null, 2));
} finally {
  await client.query('ROLLBACK'); client.release(); await pool.end();
}
