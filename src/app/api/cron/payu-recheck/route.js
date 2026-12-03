import { after, NextResponse } from 'next/server';
import {
  bumpRecheckAfterAttempt,
  listDuePayURechecks,
  recheckPayUTxn,
  runPayUPostPaymentJobs,
} from '@/lib/payu-fulfillment';
import pool from '@/lib/db';

export const maxDuration = 60;
export const runtime = 'nodejs';

function authorizeCron(req) {
  const authHeader = req.headers.get('authorization') || '';
  const secret = process.env.CRON_SECRET || process.env.PAYU_CRON_SECRET || 'MTBOSS-cashback-cron-secret';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const vercelCron = req.headers.get('x-vercel-cron');
  return token === secret || Boolean(vercelCron);
}

/**
 * Daily sweep of pending payments (Vercel Hobby allows one cron run per day).
 * Real-time confirmation still comes from the PayU webhook and callback.
 * Due rows are selected by next_recheck_at on payu_payment_intents.
 * Also recovers initial service bookings stuck in PENDING with a payment_txnid.
 */
export async function POST(req) {
  try {
    if (!authorizeCron(req)) {
      return NextResponse.json({ success: false, error: 'Unauthorized cron request' }, { status: 401 });
    }

    const dueIntents = await listDuePayURechecks(25);

    const stuckBookings = await pool.query(
      `SELECT payment_txnid AS txnid
       FROM service_bookings
       WHERE payment_status = 'PENDING'
         AND payment_txnid IS NOT NULL
         AND created_at <= NOW() - INTERVAL '5 minutes'
         AND created_at >= NOW() - INTERVAL '2 days'
       ORDER BY created_at ASC
       LIMIT 15`
    ).catch(() => ({ rows: [] }));

    const txnids = [
      ...dueIntents.map((row) => row.txnid),
      ...stuckBookings.rows.map((row) => row.txnid),
    ].filter(Boolean);

    const unique = [...new Set(txnids)];
    const results = [];
    const backgroundJobs = [];

    for (const txnid of unique) {
      try {
        const outcome = await recheckPayUTxn(txnid, {
          source: 'cron_recheck',
          actor: 'cron',
        });
        if (outcome.backgroundJobs?.length) {
          backgroundJobs.push(...outcome.backgroundJobs);
        }
        if (outcome.userStatus === 'pending' || outcome.verifiedOutcome === 'pending') {
          await bumpRecheckAfterAttempt(txnid);
        }
        results.push({
          txnid,
          status: outcome.userStatus,
          verified: outcome.verifiedOutcome,
          duplicate: Boolean(outcome.duplicate),
        });
      } catch (error) {
        console.error('[PayU cron] recheck failed for', txnid, error?.message || error);
        await bumpRecheckAfterAttempt(txnid).catch(() => {});
        results.push({ txnid, status: 'error', error: error?.message || String(error) });
      }
    }

    if (backgroundJobs.length) {
      after(async () => {
        await runPayUPostPaymentJobs(backgroundJobs);
      });
    }

    return NextResponse.json({
      success: true,
      checked: results.length,
      results,
    });
  } catch (error) {
    console.error('POST /api/cron/payu-recheck error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET(req) {
  return POST(req);
}
