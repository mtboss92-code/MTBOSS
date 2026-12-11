import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import {
  parseMsg91OtpWebhookPayload,
  logMsg91OtpEvent,
  OTP_DELIVERY_STATUS,
} from '@/lib/msg91-client';
import { upsertOtpDeliveryReport, getOtpDeliveryReportByRequestId } from '@/lib/otp-delivery-store';

export const runtime = 'nodejs';

function safeEqualString(a, b) {
  const left = Buffer.from(String(a || ''), 'utf8');
  const right = Buffer.from(String(b || ''), 'utf8');
  if (left.length !== right.length) return false;
  try {
    return timingSafeEqual(left, right);
  } catch {
    return false;
  }
}

/**
 * Validate MSG91 webhook using a shared secret.
 * Configure the same value as a custom header in MSG91 webhook settings:
 *   Header: x-mtboss-webhook-secret: <MSG91_WEBHOOK_SECRET>
 * Or Authorization: Bearer <MSG91_WEBHOOK_SECRET>
 */
function isAuthorizedWebhook(req) {
  const expected = process.env.MSG91_WEBHOOK_SECRET?.trim();
  if (!expected) {
    // Fail closed when secret is not configured — webhook support is optional.
    return false;
  }

  const headerSecret =
    req.headers.get('x-mtboss-webhook-secret') ||
    req.headers.get('x-msg91-webhook-secret') ||
    '';
  if (headerSecret && safeEqualString(headerSecret, expected)) return true;

  const auth = req.headers.get('authorization') || '';
  if (auth.toLowerCase().startsWith('bearer ')) {
    const token = auth.slice(7).trim();
    if (token && safeEqualString(token, expected)) return true;
  }

  return false;
}

/**
 * POST /api/webhooks/msg91/otp-delivery
 * MSG91 OTP "On Report Received" webhook.
 * Docs: https://msg91.com/help/webhook-new/how-to-receive-otp-delivery-reports-via-webhook
 *
 * Does not affect OTP verification — reports are diagnostic / ops only.
 */
export async function POST(req) {
  try {
    if (!process.env.MSG91_WEBHOOK_SECRET?.trim()) {
      return NextResponse.json(
        {
          success: false,
          error: 'Webhook disabled. Set MSG91_WEBHOOK_SECRET and configure the header in MSG91.',
        },
        { status: 503 },
      );
    }

    if (!isAuthorizedWebhook(req)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    let body;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 });
    }

    // MSG91 may send a single object or an array of reports.
    const payloads = Array.isArray(body) ? body : [body];
    const results = [];

    for (const item of payloads) {
      const parsed = parseMsg91OtpWebhookPayload(item || {});
      if (!parsed?.requestId) {
        results.push({ ok: false, error: 'missing_request_id' });
        continue;
      }

      const existing = await getOtpDeliveryReportByRequestId(parsed.requestId);
      const row = await upsertOtpDeliveryReport({
        requestId: parsed.requestId,
        mobileMasked: parsed.mobileMasked,
        templateId: parsed.templateId,
        acceptanceStatus: OTP_DELIVERY_STATUS.REQUEST_ACCEPTED,
        deliveryStatus: parsed.status || OTP_DELIVERY_STATUS.DELIVERY_UNKNOWN,
        failureReason: parsed.failureReason,
        failureClass: parsed.failureClass,
        statusCode: parsed.statusCode,
        rawStatus: parsed.rawStatus,
        deliveredAt: parsed.deliveredAt,
        source: 'webhook',
      });

      const duplicate =
        existing &&
        existing.delivery_status === (parsed.status || existing.delivery_status) &&
        String(existing.failure_reason || '') === String(parsed.failureReason || '');

      logMsg91OtpEvent('webhook_delivery_report', {
        requestId: parsed.requestId,
        deliveryStatus: parsed.status,
        failureReason: parsed.failureReason,
        failureClass: parsed.failureClass,
        mobile: parsed.mobileMasked,
        templateId: parsed.templateId,
        duplicate: Boolean(duplicate),
      });

      results.push({
        ok: true,
        requestId: parsed.requestId,
        deliveryStatus: parsed.status,
        duplicate: Boolean(duplicate),
        id: row?.id || null,
      });
    }

    return NextResponse.json({ success: true, results });
  } catch (error) {
    console.error('[webhooks/msg91/otp-delivery] Error:', error.message);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}

/** Health / docs probe — does not expose secrets. */
export async function GET() {
  const enabled = Boolean(process.env.MSG91_WEBHOOK_SECRET?.trim());
  return NextResponse.json({
    success: true,
    enabled,
    path: '/api/webhooks/msg91/otp-delivery',
    auth: 'Set MSG91_WEBHOOK_SECRET and configure header x-mtboss-webhook-secret in MSG91 webhook settings.',
  });
}
