import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

async function loadRoute({ failInsert = false, missingTable = false } = {}) {
  const deferred = [];
  const calls = [];
  const source = readFileSync(new URL('../src/app/api/primary-service-enquiries/route.js', import.meta.url), 'utf8')
    .replace(/^import [^;]*;\r?\n/gm, '');
  const bindings = {
    NextResponse: Response,
    after: callback => deferred.push(callback),
    createInitializationGuard: initialize => initialize,
    ensureAgentSchema: async () => { calls.push('lead'); },
    cleanText: value => String(value || '').trim(),
    normalizePhone: value => String(value || '').replace(/\D/g, ''),
    validateContactFields: () => null,
    verifyBearer: () => null,
    notifyAdminSubmission: async () => { calls.push('notification'); },
    fetch: async () => { calls.push('email'); return Response.json({ success: true }); },
    pool: { query: async sql => {
      if (sql.includes('INSERT INTO primary_service_enquiries')) {
        calls.push('save');
        if (missingTable) {
          missingTable = false;
          throw Object.assign(new Error('Missing table'), { code: '42P01' });
        }
        if (failInsert) throw new Error('Database unavailable');
        return { rows: [{ id: 42, name: 'Test Customer', phone: '9876543210', service_title: 'Home Construction' }] };
      }
      if (sql.includes('CREATE TABLE IF NOT EXISTS primary_service_enquiries')) calls.push('setup');
      return { rows: [] };
    } },
  };
  const key = '__primaryServiceTest' + Math.random().toString(36).slice(2);
  globalThis[key] = bindings;
  try {
    const adapter = `const { ${Object.keys(bindings).join(', ')} } = globalThis.${key};\n`;
    const route = await import('data:text/javascript;base64,' + Buffer.from(adapter + source).toString('base64'));
    return { route, calls, deferred };
  } finally { delete globalThis[key]; }
}

function request(overrides = {}) {
  return new Request('https://example.test/api/primary-service-enquiries', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ service_title: 'Home Construction', name: 'Test Customer', phone: '9876543210', state: 'Delhi', city: 'Delhi', address: 'Test address', ...overrides }),
  });
}

test('saved enquiry returns success before any lead sync or external notifications start', async () => {
  const { route, calls, deferred } = await loadRoute();
  const response = await route.POST(request());
  assert.equal(response.status, 201);
  assert.equal((await response.json()).data.id, 42);
  assert.deepEqual(calls, ['save']);
  assert.equal(deferred.length, 1);
  await deferred[0]();
  assert.deepEqual(new Set(calls), new Set(['save', 'lead', 'email', 'notification']));
});

test('invalid enquiry never saves or schedules follow-up work', async () => {
  const { route, calls, deferred } = await loadRoute();
  assert.equal((await route.POST(request({ name: '' }))).status, 400);
  assert.deepEqual(calls, []);
  assert.deepEqual(deferred, []);
});

test('a fresh database initializes and retries the rejected insert once', async () => {
  const { route, calls, deferred } = await loadRoute({ missingTable: true });
  const response = await route.POST(request());
  assert.equal(response.status, 201);
  assert.deepEqual(calls, ['save', 'setup', 'save']);
  assert.equal(deferred.length, 1);
});

test('failed persistence does not report success or schedule notifications', async () => {
  const { route, deferred } = await loadRoute({ failInsert: true });
  const originalError = console.error;
  console.error = () => {};
  try {
    const response = await route.POST(request());
    assert.equal(response.status, 500);
    assert.equal((await response.json()).success, false);
    assert.deepEqual(deferred, []);
  } finally { console.error = originalError; }
});
