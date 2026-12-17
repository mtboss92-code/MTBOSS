import { requireRole, unauthorized } from '@/lib/auth';
import codes from './diagnostic-codes.json';

const routes = new Set(codes.routes);
const reasons = new Set(codes.reasons);
const methods = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']);
const windows = new Map();
const maxBytes = 8192;

function acceptBatch(id, now) {
  const bucket = windows.get(id);
  if (bucket && bucket.until > now) return ++bucket.count <= 40;
  if (windows.size >= 5000) {
    for (const [key, entry] of windows) if (entry.until <= now) windows.delete(key);
    if (windows.size >= 5000) return false;
  }
  windows.set(id, { until: now + 60000, count: 1 });
  return true;
}

function cleanEvent(value, now) {
  if (!value || typeof value !== 'object') return null;
  const { at, method, route, status, ms, reason } = value;
  if (!routes.has(route) || !methods.has(method) || !reasons.has(reason)) return null;
  if (!Number.isSafeInteger(status) || (status !== 0 && (status < 100 || status > 599))) return null;
  if (!Number.isSafeInteger(at) || !Number.isSafeInteger(ms) || ms < 0) return null;
  return {
    at: Math.abs(now - at) < 86400000 ? new Date(at).toISOString() : null,
    method, route, status, ms: Math.min(ms, 3600000), reason,
  };
}

// Client-reported diagnostics only. Never log raw request content or the user's identity.
export async function POST(req) {
  if (process.env.MOBILE_API_LOGS_DISABLED === 'true') return new Response(null, { status: 403 });
  const user = requireRole(req, 'user');
  if (!user?.id) return unauthorized();
  const now = Date.now();
  if (!acceptBatch(user.id, now)) return new Response(null, { status: 429 });
  if (Number(req.headers.get('content-length')) > maxBytes) return new Response(null, { status: 413 });
  // Some proxies forward uploads without a Content-Length header.
  if (!req.body) return new Response(null, { status: 400 });
  const reader = req.body.getReader();
  let body;
  try {
    const chunks = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return new Response(null, { status: 413 });
      }
      chunks.push(value);
    }
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return new Response(null, { status: 400 });
  }
  if (typeof body?.session !== 'string' || !/^[a-f0-9]{8}$/.test(body.session) ||
      !Array.isArray(body.events) || !body.events.length || body.events.length > 10) {
    return new Response(null, { status: 400 });
  }
  const events = body.events.map((value) => cleanEvent(value, now));
  if (events.some((event) => !event)) return new Response(null, { status: 400 });
  console.info('[mobile-api]', JSON.stringify({ session: body.session, events }));
  return new Response(null, { status: 204 });
}
