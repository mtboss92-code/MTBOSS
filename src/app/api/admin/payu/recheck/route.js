import { after, NextResponse } from 'next/server';
import { requireRole, unauthorized } from '@/lib/auth';
import {
  recheckPayUTxn,
  runPayUPostPaymentJobs,
} from '@/lib/payu-fulfillment';
import { ensurePayUIntentSchema } from '@/lib/payu-intents';
import pool from '@/lib/db';

export const maxDuration = 30;
export const runtime = 'nodejs';

/**
 * Secure admin "Recheck Payment" action.
 * Always calls PayU Verify Payment server-side.
 * Never marks an order paid from screenshots or client-supplied status.
 */
export async function POST(req) {
  try {
    const admin = requireRole(req, 'admin');
    if (!admin) return unauthorized();

    const body = await req.json().catch(() => ({}));
    let txnid = String(body.txnid || body.payment_txnid || '').trim();
    const bookingId = body.booking_id || body.bookingId || null;
    const orderId = body.order_id || body.orderId || null;

    await ensurePayUIntentSchema();

    if (!txnid && bookingId) {
      const booking = await pool.query(
        `SELECT payment_txnid
         FROM service_bookings
         WHERE id = $1`,
        [bookingId]
      );
      txnid = booking.rows[0]?.payment_txnid || '';

      if (!txnid) {
        const intent = await pool.query(
          `SELECT txnid FROM payu_payment_intents
           WHERE purpose IN ('booking_final', 'booking_initial')
             AND entity_id = $1
           ORDER BY created_at DESC
           LIMIT 1`,
          [bookingId]
        );
        txnid = intent.rows[0]?.txnid || '';
      }
    }

    if (!txnid && orderId) {
      const intent = await pool.query(
        `SELECT txnid FROM payu_payment_intents
         WHERE purpose = 'shop_order'
           AND (
             entity_id = $1
             OR package_id = $2
             OR package_id LIKE $3
             OR package_id LIKE $4
             OR package_id LIKE $5
           )
         ORDER BY created_at DESC
         LIMIT 1`,
        [
          orderId,
          String(orderId),
          `${orderId},%`,
          `%,${orderId},%`,
          `%,${orderId}`,
        ]
      );
      txnid = intent.rows[0]?.txnid || '';
    }

    if (!txnid) {
      return NextResponse.json(
        { success: false, error: 'txnid, booking_id, or order_id is required' },
        { status: 400 }
      );
    }

    const actor = admin.email || `admin:${admin.id || 'unknown'}`;
    const result = await recheckPayUTxn(txnid, {
      source: 'admin_recheck',
      actor,
    });

    if (result.backgroundJobs?.length) {
      after(async () => {
        await runPayUPostPaymentJobs(result.backgroundJobs);
      });
    }

    const history = await pool.query(
      `SELECT previous_status, new_status, source, actor, note, created_at
       FROM payu_payment_status_history
       WHERE txnid = $1
       ORDER BY created_at DESC
       LIMIT 20`,
      [txnid]
    );

    return NextResponse.json({
      success: true,
      txnid,
      payment_status: result.userStatus,
      verified_outcome: result.verifiedOutcome,
      already_paid: Boolean(result.alreadyPaid),
      message: result.message,
      safe_fields: result.safeFields || null,
      history: history.rows,
    });
  } catch (error) {
    console.error('Admin PayU recheck error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Unable to recheck payment' },
      { status: 500 }
    );
  }
}

export async function GET(req) {
  try {
    const admin = requireRole(req, 'admin');
    if (!admin) return unauthorized();

    const { searchParams } = new URL(req.url);
    const txnid = String(searchParams.get('txnid') || '').trim();
    if (!txnid) {
      return NextResponse.json({ success: false, error: 'txnid is required' }, { status: 400 });
    }

    await ensurePayUIntentSchema();
    const [intent, history, events] = await Promise.all([
      pool.query(`SELECT * FROM payu_payment_intents WHERE txnid = $1`, [txnid]),
      pool.query(
        `SELECT previous_status, new_status, source, actor, note, safe_details, created_at
         FROM payu_payment_status_history WHERE txnid = $1 ORDER BY created_at DESC LIMIT 50`,
        [txnid]
      ),
      pool.query(
        `SELECT source, status, unmappedstatus, mihpayid, processed, created_at
         FROM payu_payment_events WHERE txnid = $1 ORDER BY created_at DESC LIMIT 50`,
        [txnid]
      ),
    ]);

    return NextResponse.json({
      success: true,
      intent: intent.rows[0] || null,
      history: history.rows,
      events: events.rows,
    });
  } catch (error) {
    console.error('Admin PayU status history error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
