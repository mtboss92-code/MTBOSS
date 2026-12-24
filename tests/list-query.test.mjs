import test from 'node:test';
import assert from 'node:assert/strict';
import { readListQuery, containsPattern, listPagination, queryList, listDate } from '../src/lib/list-query.js';
import { listManagedBlogs } from '../src/lib/blog-list.js';
import { listSellerProducts } from '../src/lib/seller-product-list.js';

test('list parameters reject malformed pages, oversized searches and injected identifiers', () => {
  for (const input of ['page=-1', 'page=1.2', 'page=1abc', 'limit=101', 'limit=Infinity', 'sort=__proto__', 'sort=created_at;DROP TABLE users', 'order=sideways', `search=${'x'.repeat(201)}`]) {
    assert.throws(() => readListQuery(new URLSearchParams(input)), { status: 400 });
  }
  assert.equal(readListQuery(new URLSearchParams('page=2&pageSize=50')).offset, 50);
  assert.equal(containsPattern('50%_\\'), '%50\\%\\_\\\\%');
});

test('empty and deleted last pages resolve to valid metadata', () => {
  assert.deepEqual([listPagination(50, 20, 0).page, listPagination(50, 20, 0).totalPages], [1, 1]);
  const result = listPagination(3, 20, 100, 40);
  assert.equal(result.page, 2); assert.equal(result.hasNextPage, false); assert.equal(result.totalRecords, 100);
});

test('date filters reject impossible calendar dates before SQL execution', () => {
  assert.equal(listDate('2024-02-29'), '2024-02-29');
  assert.equal(listDate(''), null);
  for (const value of ['2026-02-29', '2026-02-31', '2026-13-01', 'yesterday']) assert.throws(() => listDate(value), { status: 400 });
});

test('ownership applies before both counts and page selection; filters stay parameterized', async () => {
  const calls = [];
  const db = { query: async (sql, params) => { calls.push({ sql, params }); return calls.length === 1 ? { rows: [{ total_records: '31', filtered_records: '21' }] } : { rows: [{ id: 22 }] }; } };
  const result = await queryList(db, { from: 'records', select: 'id, name', scope: 'owner_id = $1', scopeParams: [7], filters: ['name ILIKE $2'], filterParams: ["%x' OR TRUE --%"], query: readListQuery(new URLSearchParams('page=99&limit=20')) });
  assert.equal(result.pagination.page, 2);
  assert.match(calls[0].sql, /WHERE owner_id = \$1/);
  assert.match(calls[1].sql, /WHERE \(owner_id = \$1\) AND \(name ILIKE \$2\)/);
  assert.match(calls[1].sql, /created_at DESC NULLS LAST, id ASC LIMIT \$3 OFFSET \$4/);
  assert.deepEqual(calls[1].params, [7, "%x' OR TRUE --%", 20, 20]);
  assert.doesNotMatch(calls[1].sql, /OR TRUE/);
});

test('blog search, category and status combine in one query with independent facets', async () => {
  const calls = [];
  const db = { query: async (sql, params) => { calls.push({ sql, params }); return { rows: [{ total: 25, filtered: 1, data: [{ id: 5 }], categories: ['Guide'], authors: ['Editor'] }] }; } };
  const result = await listManagedBlogs(db, new URLSearchParams('search=steel&category=Guide&status=DRAFT&sort=title&order=asc'));
  assert.equal(calls.length, 1);
  assert.match(calls[0].sql, /status <> 'ARCHIVED'/);
  assert.match(calls[0].sql, /title ASC NULLS LAST, id ASC/);
  assert.deepEqual(calls[0].params.slice(0, 3), ['DRAFT', 'Guide', '%steel%']);
  assert.deepEqual(result.facets.categories, ['Guide']);
});

test('seller counts and search retain the authorized subquery and assignment filter', async () => {
  const calls = [];
  const db = { query: async (sql, params) => { calls.push({ sql, params }); return { rows: calls.length === 1 ? [{ total_records: 10, filtered_records: 1 }] : [] }; } };
  await listSellerProducts(db, new URLSearchParams('search=sheet&approval_status=assigned_admin'), 'SELECT * FROM products WHERE vendor_id = $1', [17]);
  assert.equal((calls[0].sql.match(/vendor_id = \$1/g) || []).length, 2);
  assert.match(calls[1].sql, /is_admin_assigned = TRUE/);
  assert.deepEqual(calls[1].params, [17, '%sheet%', 20, 0]);
});
