import test from 'node:test';
import assert from 'node:assert/strict';
import { ownsMaterialOrder } from '../src/lib/material-order-owner.mjs';
import { readFileSync } from 'node:fs';
import { ORDER_FILTERS, materialOrderQuery, orderTimeline } from '../src/lib/material-order-query.mjs';

test('customer ID takes priority over a delivery email, including on legacy records', () => {
  const actor = { role: 'user', id: 4, email: 'buyer@example.test' };
  const order = { user_id: 5, user_email: actor.email };
  assert.equal(ownsMaterialOrder(order, actor), false);
  assert.equal(ownsMaterialOrder({ ...order, user_id: '4' }, actor), true);
  assert.equal(ownsMaterialOrder({ ...order, user_id: null }, actor), true);
  assert.equal(ownsMaterialOrder({}, { role: 'user', id: 4 }), false);
  assert.equal(ownsMaterialOrder(order, { role: 'supplier', id: 5 }), false);
});

test('order search binds customer scope and literal search terms, limits page size and sorts safely', () => {
  const scope = { sql: 'me.user_id = $1', params: [7] };
  const query = materialOrderQuery(new URLSearchParams({ filter: 'returns', q: '50%', sort: 'amount_high', page: '-2', limit: '900' }), scope);
  assert.match(query.where, /me.user_id = \$1/);
  assert.match(query.where, /return_status/);
  assert.match(query.where, /material_type ILIKE \$2/);
  assert.deepEqual(query.params, [7, String.raw`%50\%%`]);
  assert.equal(query.page, 1);
  assert.equal(query.limit, 50);
  assert.match(query.sortSql, /grand_total DESC/);
  const unknown = materialOrderQuery(new URLSearchParams('sort=unknown&filter=constructor&order=MO-7'), scope);
  assert.equal(unknown.filter, 'all');
  assert.equal(unknown.sort, 'newest');
  assert.deepEqual(unknown.params, [7, 'MO-7']);
});

test('tracking uses recorded dates, leaves missing dates empty and separates cancellations', () => {
  const order = { status: 'dispatched', created_at: '2026-10-01', history: [{ status: 'dispatched', created_at: '2026-10-03' }] };
  const { stages } = orderTimeline(order);
  assert.deepEqual(stages.map(s => s.state), ['done', 'done', 'current', 'pending', 'pending']);
  assert.equal(stages[1].date, null);
  assert.equal(stages[2].date, '2026-10-03');
  const stopped = orderTimeline({ ...order, status: 'cancelled' });
  assert.ok(stopped.cancelled);
  assert.ok(!stopped.stages.some(s => s.state === 'current'));
  assert.equal(orderTimeline({ status: 'fulfilled' }).stages[4].state, 'current');
});

// Exercise the route with isolated auth and DB adapters. Never place or change a live order.
async function orderApi(actor, queries) {
  const source = readFileSync(new URL('../src/app/api/material-orders/route.js', import.meta.url), 'utf8')
    .replace(/^import [^;]*;\r?\n/gm, '');
  const bindings = {
    requireRole: (_, role) => actor?.role === role ? actor : null,
    ensureMaterialOrderSchema: async () => {},
    NextResponse: Response,
    MATERIAL_ORDER_STATUSES: [],
    ORDER_FILTERS, materialOrderQuery, materialInvoiceGst: () => null,
    pool: { async query(sql, params) {
      queries.push({ sql, params });
      if (sql.includes(' AS active')) return { rows: [{ total: 18, active: 2, delivered: 12, returns: 3 }] };
      if (sql.includes('COUNT(*)')) return { rows: [{ total: 3 }] };
      return { rows: [{ id: 12, free_vendor_phone: 'private' }] };
    } },
  };
  const key = '__orders' + Math.random().toString(36).slice(2);
  globalThis[key] = bindings;
  try {
    const adapter = `const { ${Object.keys(bindings).join(',')} } = globalThis.${key};\n`;
    return await import('data:text/javascript;base64,' + Buffer.from(adapter + source).toString('base64'));
  } finally { delete globalThis[key]; }
}

test('summary fetches only scoped counts and rejects non-customer sessions', async () => {
  const queries = [];
  const req = new Request('https://example.test/api/material-orders?action=summary');
  for (const actor of [null, { id: 7, role: 'supplier' }]) {
    const api = await orderApi(actor, queries);
    assert.equal((await api.GET(req)).status, 401);
  }
  assert.equal(queries.length, 0);
  const api = await orderApi({ id: 7, role: 'user' }, queries);
  const response = await (await api.GET(req)).json();
  assert.equal(response.summary.total, 18);
  assert.equal(queries.length, 1);
  assert.deepEqual(queries[0].params, [7, null]);
  assert.match(queries[0].sql, /me\.user_id = \$1/);
});

test('filtered page clamps to last available page, keeps account totals and hides vendor contact', async () => {
  const queries = [];
  const api = await orderApi({ id: 7, role: 'user', email: 'buyer@example.test' }, queries);
  const response = await api.GET(new Request('https://example.test/api/material-orders?paged=1&filter=returns&q=tile&page=10&limit=2&sort=oldest'));
  const result = await response.json();
  assert.deepEqual(result.pagination, { page: 2, pages: 2, total: 3, limit: 2 });
  assert.equal(result.summary.total, 18);
  assert.equal(result.data[0].free_vendor_phone, undefined);
  for (const query of queries) {
    assert.match(query.sql, /me\.user_id = \$1/);
    assert.deepEqual(query.params.slice(0, 2), [7, 'buyer@example.test']);
  }
  assert.match(queries.at(-1).sql, /ORDER BY me.created_at ASC/);
  assert.deepEqual(queries.at(-1).params.slice(2), ['%tile%', 2, 2]);
});
