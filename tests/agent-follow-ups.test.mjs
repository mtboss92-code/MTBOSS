import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { indiaDate, pendingFollowUp, escapeEmail } from '../src/lib/follow-up-utils.js';

test('follow-up dates use India midnight, independently of server timezone', () => {
  assert.equal(indiaDate(new Date('2026-12-24T18:29:59Z')), '2026-12-24');
  assert.equal(indiaDate(new Date('2026-12-24T18:30:00Z')), '2026-12-25');
});

test('read notifications do not complete a follow-up; closed and completed leads are excluded', () => {
  const lead = { follow_up_date: '2026-12-25', status: 'New', lead_stage: 'New', is_read: true };
  assert.equal(pendingFollowUp(lead), true);
  for (const change of [{ follow_up_date: null }, { status: 'Converted' }, { status: 'Lost' }, { lead_stage: 'Final' }, { lead_stage: 'Lost' }, { follow_up_completed_at: '2026-12-25' }]) {
    assert.equal(pendingFollowUp({ ...lead, ...change }), false);
  }
});

test('lead details cannot inject HTML into reminder email', () => {
  assert.equal(escapeEmail('<img src="x">&'), '&lt;img src=&quot;x&quot;&gt;&amp;');
});

// Exercise delivery orchestration with an isolated database/SMTP adapter. No real emails or DB writes.
async function workerFixture(send) {
  const queries = [];
  const lead = { id: 42, version: 1, email: 'agent@example.test', client_name: '<Party>', follow_up_date: '2026-12-25' };
  let selected = false;
  let released = 0;
  const client = {
    async query(sql, args) {
      queries.push({ sql, args });
      if (sql.startsWith('SELECT l.*')) {
        if (selected) return { rows: [] };
        selected = true;
        return { rows: [lead] };
      }
      return { rows: [] };
    },
    release() { released++; },
  };
  globalThis.__followUpFixture = {
    pool: { query: client.query, connect: async () => client },
    send,
  };
  const source = (await readFile(new URL('../src/lib/agent-follow-ups.js', import.meta.url), 'utf8'))
    .replace(/^import .*;\r?\n/gm, '')
    .replace('const due =', `const pool = globalThis.__followUpFixture.pool;
      const sendBrandedEmail = globalThis.__followUpFixture.send;
      const ensureFollowUpSchema = async () => {};
      const ensureAgentNotificationsSchema = async () => {};
      const escapeEmail = ${escapeEmail.toString()};
      const due =`);
  const { runFollowUpReminders } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}#${Math.random()}`);
  const result = await runFollowUpReminders({ origin: 'https://example.test' });
  delete globalThis.__followUpFixture;
  return { result, queries, released };
}

test('successful SMTP delivery is recorded and links to the assigned lead', async () => {
  let message;
  const { result, queries, released } = await workerFixture(async (mail) => { message = mail; return { accepted: [mail.to] }; });
  assert.deepEqual(result, { sent: 1, failed: 0 });
  assert.match(message.html, /&lt;Party&gt;/);
  assert.match(message.html, /tab=leads&amp;leadId=42/);
  assert.ok(queries.some(({ sql }) => sql.includes('email_sent_at = NOW()')));
  assert.equal(released, 2);
});

test('SMTP failure preserves dashboard notification and schedules retry without marking sent', async () => {
  const { result, queries } = await workerFixture(async () => { throw new Error('SMTP unavailable'); });
  assert.deepEqual(result, { sent: 0, failed: 1 });
  assert.match(queries[0].sql, /INSERT INTO agent_notifications/);
  assert.ok(queries.some(({ sql }) => sql.includes("INTERVAL '15 minutes'")));
  assert.ok(!queries.some(({ sql }) => sql.includes('email_sent_at = NOW()')));
  assert.ok(queries.some(({ sql }) => sql === 'COMMIT'));
});

test('missing SMTP configuration is treated as retryable failure', async () => {
  const { result } = await workerFixture(async () => null);
  assert.deepEqual(result, { sent: 0, failed: 1 });
});

test('runtime schema and deployment migration stay identical', async () => {
  const runtime = await readFile(new URL('../src/lib/agent-follow-up-schema.js', import.meta.url), 'utf8');
  const migration = await readFile(new URL('../database/migrations/20261221_agent_follow_ups.sql', import.meta.url), 'utf8');
  const sql = runtime.match(/await pool\.query\(`([\s\S]*?)`\);/)[1];
  assert.equal(sql.replaceAll('\r', '').trim(), migration.replaceAll('\r', '').trim());
});

test('cron rejects absent secrets and forged scheduler headers; valid bearer runs the worker', async () => {
  const previous = process.env.CRON_SECRET;
  const source = (await readFile(new URL('../src/app/api/cron/agent-follow-ups/route.js', import.meta.url), 'utf8'))
    .replace(/^import .*;\r?\n/gm, '');
  const adapter = `const NextResponse = { json: (body, options = {}) => ({ body, status: options.status || 200 }) };
    const runFollowUpReminders = async () => ({ sent: 1, failed: 0 });
    const getPublicAppOrigin = () => 'https://example.test';\n`;
  const { GET } = await import(`data:text/javascript;base64,${Buffer.from(adapter + source).toString('base64')}`);
  const req = (authorization) => ({ headers: new Headers({ authorization, 'x-vercel-cron': '1' }) });
  try {
    delete process.env.CRON_SECRET;
    assert.equal((await GET(req('Bearer undefined'))).status, 401);
    process.env.CRON_SECRET = 'test-only-secret';
    assert.equal((await GET(req('Bearer wrong'))).status, 401);
    const result = await GET(req('Bearer test-only-secret'));
    assert.equal(result.status, 200);
    assert.equal(result.body.sent, 1);
  } finally {
    if (previous === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = previous;
  }
});

test('logged-out lead links survive sign-in and cannot redirect to external sites', async () => {
  const source = (await readFile(new URL('../middleware.js', import.meta.url), 'utf8'))
    .replace(/^import .*;\r?\n/gm, '');
  const adapter = 'const NextResponse = { redirect: (url) => url, next: () => null };\n';
  const { middleware } = await import(`data:text/javascript;base64,${Buffer.from(adapter + source).toString('base64')}`);
  const request = (path, loggedIn = false) => ({
    url: `https://example.test${path}`, nextUrl: new URL(`https://example.test${path}`),
    cookies: { get: (key) => key === 'agent-auth-token' && loggedIn ? { value: 'test-cookie' } : undefined },
  });
  const redirected = middleware(request('/agent/dashboard?tab=leads&leadId=42'));
  assert.equal(redirected.pathname, '/agent/login');
  assert.equal(redirected.searchParams.get('next'), '/agent/dashboard?tab=leads&leadId=42');
  const signedIn = middleware(request(redirected.pathname + redirected.search, true));
  assert.equal(signedIn.pathname + signedIn.search, '/agent/dashboard?tab=leads&leadId=42');
  const blocked = middleware(request('/agent/login?next=https://untrusted.test', true));
  assert.equal(blocked.origin, 'https://example.test');
  assert.equal(blocked.pathname, '/agent/dashboard');
});
