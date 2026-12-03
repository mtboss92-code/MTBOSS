import { after, NextResponse } from 'next/server';
import {
  parsePayURequestBody,
  logSafePayUResponse,
  verifyPayUResponse,
  getPayUConfig,
  extractSafePayUFields,
} from '@/lib/payu';
import {
  processVerifiedPayUPayment,
  runPayUPostPaymentJobs,
} from '@/lib/payu-fulfillment';
import { recordPayUEvent } from '@/lib/payu-intents';

export const maxDuration = 30;
export const runtime = 'nodejs';

/**
 * Public HTTPS PayU server-to-server webhook.
 * Validates reverse hash, records the event, returns 200 quickly.
 * Verify Payment + fulfillment + invoices run in after().
 */
export async function POST(req) {
  const started = Date.now();
  try {
    const fields = await parsePayURequestBody(req);
    const safe = logSafePayUResponse('webhook', fields);

    let key;
    try {
      key = getPayUConfig().key;
    } catch (error) {
      console.error('[PayU webhook] config error:', error.message);
      return NextResponse.json({ success: false, error: 'PayU not configured' }, { status: 503 });
    }

    if (String(fields.key || '') !== key || !verifyPayUResponse(fields)) {
      await recordPayUEvent({
        txnid: fields.txnid || 'unknown',
        source: 'webhook_invalid_hash',
        eventKey: `webhook_invalid:${fields.txnid || 'unknown'}:${fields.mihpayid || ''}:${Date.now()}`,
        status: fields.status,
        unmappedstatus: fields.unmappedstatus,
        mihpayid: fields.mihpayid,
        amount: fields.amount,
        payloadSafe: safe,
      }).catch(() => {});

      console.warn('[PayU webhook] Invalid reverse hash or merchant key mismatch', {
        txnid: fields.txnid,
        mihpayid: fields.mihpayid,
      });
      return NextResponse.json({ success: false, error: 'invalid_hash' }, { status: 200 });
    }

    const eventKey = `webhook:${fields.txnid}:${fields.mihpayid || ''}:${fields.status || ''}:${fields.unmappedstatus || ''}`;
    const recorded = await recordPayUEvent({
      txnid: fields.txnid,
      source: 'webhook',
      eventKey,
      status: fields.status,
      unmappedstatus: fields.unmappedstatus,
      mihpayid: fields.mihpayid,
      amount: fields.amount,
      payloadSafe: extractSafePayUFields(fields),
    });

    // Respond immediately after validation + durable event record.
    after(async () => {
      try {
        if (recorded.event?.processed) return;
        const result = await processVerifiedPayUPayment({
          fields,
          source: 'webhook',
          actor: 'payu_webhook',
          requireVerify: true,
        });
        if (result.backgroundJobs?.length) {
          await runPayUPostPaymentJobs(result.backgroundJobs);
        }
      } catch (error) {
        console.error('[PayU webhook] background processing failed:', error?.message || error);
      }
    });

    return NextResponse.json({
      success: true,
      txnid: fields.txnid,
      accepted: true,
      duplicate: !recorded.inserted,
      ms: Date.now() - started,
    }, { status: 200 });
  } catch (error) {
    console.error('[PayU webhook] error:', error);
    return NextResponse.json({
      success: false,
      error: 'recorded_for_recheck',
      ms: Date.now() - started,
    }, { status: 200 });
  }
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: 'payu-webhook',
    message: 'POST form-urlencoded or multipart PayU notifications to this endpoint.',
  });
}
