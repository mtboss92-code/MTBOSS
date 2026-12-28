import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireRole } from '@/lib/auth';
import {
  addMaterialOrderEvent,
  ensureMaterialOrderSchema,
  MATERIAL_RETURN_REASONS,
  MATERIAL_RETURN_WINDOW_DAYS,
} from '@/lib/material-orders';
import { deliverReturnSubmissionEmails, deliverReturnStatusUpdateEmail } from '@/lib/customer-communications';
import { ensureCashbackSchema, ensureWallet, reverseOrderCashback } from '@/lib/cashback/service';
import { releaseWalletRedeem } from '@/lib/wallet/redeem';

function resolveActor(req) {
  for (const role of ['admin', 'user', 'supplier', 'vendor', 'franchise']) {
    const account = requireRole(req, role);
    if (account) return { ...account, role };
  }
  return null;
}

function computeRefundAmount(order) {
  const grand = Number(order.grand_total) || 0;
  const walletUsed = Number(order.wallet_used) || 0;
  if (grand > 0 || walletUsed > 0) return Math.round((grand + walletUsed) * 100) / 100;
  return Math.round((Number(order.product_total) || Number(order.amount_received) || 0) * 100) / 100;
}

function deliveryTimestamp(order) {
  return order.fulfilled_at || order.updated_at || order.created_at || null;
}

function isWithinReturnWindow(order) {
  const deliveredAt = deliveryTimestamp(order);
  if (!deliveredAt) return true;
  const ms = Date.now() - new Date(deliveredAt).getTime();
  if (Number.isNaN(ms) || ms < 0) return true;
  return ms <= MATERIAL_RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
}

const ACTIVE_RETURN_STATUSES = ['REQUESTED', 'APPROVED', 'PICKED_UP', 'INSPECTED', 'PROCESSING', 'COMPLETED'];
const PATCH_STATUSES = ['APPROVED', 'PICKED_UP', 'INSPECTED', 'PROCESSING', 'COMPLETED', 'REJECTED'];
const RETURN_TRANSITIONS = {
  REQUESTED: ['APPROVED', 'REJECTED'],
  APPROVED: ['PICKED_UP', 'REJECTED'],
  PICKED_UP: ['INSPECTED'],
  INSPECTED: ['PROCESSING', 'REJECTED'],
  PROCESSING: ['COMPLETED'],
};

async function creditWalletRefund(client, { userId, orderId, orderReference, amount }) {
  if (!userId || !(amount > 0)) return false;

  await ensureWallet(userId, client);

  await client.query(
    `UPDATE wallets
        SET balance = balance + $1,
            updated_at = NOW()
      WHERE user_id = $2`,
    [amount, userId]
  );

  await client.query(
    `INSERT INTO wallet_transactions
      (user_id, order_id, type, source, status, amount, remaining_amount, available_at, note, created_at)
     VALUES ($1, $2, 'CREDIT', 'REFUND', 'AVAILABLE', $3, $3, NOW(), $4, NOW())`,
    [
      userId,
      orderId,
      amount,
      `Refund for returned order ${orderReference || `#${orderId}`}`,
    ]
  );

  return true;
}

// ── POST: Customer submits Return / Replacement request ───────────────────────
export async function POST(req, { params }) {
  const client = await pool.connect();
  try {
    await ensureMaterialOrderSchema();
    await ensureCashbackSchema();
    const resolvedParams = await params;
    const orderId = Number(resolvedParams?.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return NextResponse.json({ success: false, error: 'Invalid order ID' }, { status: 400 });
    }

    const actor = resolveActor(req);
    if (!actor || actor.role !== 'user') {
      return NextResponse.json({ success: false, error: 'Customer login required to request returns' }, { status: 401 });
    }

    const body = await req.json();
    const {
      reason,
      description,
      proof_images = [],
      action_type = 'REPLACEMENT',
      refund_preference = 'WALLET',
      upi_id = '',
    } = body;

    if (!reason?.trim()) {
      return NextResponse.json({ success: false, error: 'Please select a reason for the return' }, { status: 400 });
    }

    const normalizedReason = reason.trim();
    if (
      MATERIAL_RETURN_REASONS.length &&
      !MATERIAL_RETURN_REASONS.includes(normalizedReason) &&
      normalizedReason !== 'Other'
    ) {
      // Allow free-text "Other" details via description; listed reasons preferred
    }

    const actionType = action_type === 'REFUND' ? 'REFUND' : 'REPLACEMENT';
    const refundPref = refund_preference === 'UPI' ? 'UPI' : 'WALLET';
    if (actionType === 'REFUND' && refundPref === 'UPI' && !String(upi_id || '').trim()) {
      return NextResponse.json(
        { success: false, error: 'Enter a valid UPI ID for refund, or choose MTBOSS Wallet' },
        { status: 400 }
      );
    }

    await client.query('BEGIN');

    const orderRes = await client.query(
      `SELECT * FROM material_enquiries WHERE id = $1 FOR UPDATE`,
      [orderId]
    );
    const order = orderRes.rows[0];

    if (!order) {
      await client.query('ROLLBACK');
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }

    if (
      order.user_id &&
      order.user_id !== actor.id &&
      String(order.user_email || '').toLowerCase() !== String(actor.email || '').toLowerCase()
    ) {
      await client.query('ROLLBACK');
      return NextResponse.json({ success: false, error: 'You are not authorized to return this order' }, { status: 403 });
    }

    if (!['delivered', 'fulfilled'].includes(order.status)) {
      await client.query('ROLLBACK');
      return NextResponse.json(
        { success: false, error: 'Returns can only be requested once the material has been delivered' },
        { status: 400 }
      );
    }

    if (!isWithinReturnWindow(order)) {
      await client.query('ROLLBACK');
      return NextResponse.json(
        {
          success: false,
          error: `Return window has expired. Returns must be requested within ${MATERIAL_RETURN_WINDOW_DAYS} days of delivery.`,
        },
        { status: 400 }
      );
    }

    if (order.return_status && ACTIVE_RETURN_STATUSES.includes(order.return_status)) {
      await client.query('ROLLBACK');
      return NextResponse.json(
        { success: false, error: `A return request is already in status: ${order.return_status}` },
        { status: 409 }
      );
    }

    const refundAmount = computeRefundAmount(order);
    const proofImages = Array.isArray(proof_images)
      ? proof_images.filter((url) => typeof url === 'string' && url.trim()).slice(0, 6)
      : [];

    const needsProof = ![
      'Change of mind (unused, sealed)',
      'Other',
    ].includes(normalizedReason);
    if (needsProof && proofImages.length === 0) {
      await client.query('ROLLBACK');
      return NextResponse.json(
        { success: false, error: 'Please upload at least one proof photo for damaged, wrong, short or defective items' },
        { status: 400 }
      );
    }

    const returnInsert = await client.query(
      `INSERT INTO product_returns
        (order_id, order_reference, user_id, customer_name, customer_phone,
         reason, description, proof_images, action_type, refund_preference, upi_id,
         status, refund_amount, refund_status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10, $11, 'REQUESTED', $12, $13)
       RETURNING *`,
      [
        order.id,
        order.order_reference,
        actor.id,
        order.user_name || actor.name,
        order.user_phone || actor.phone,
        normalizedReason,
        description?.trim() || null,
        JSON.stringify(proofImages),
        actionType,
        refundPref,
        refundPref === 'UPI' ? String(upi_id).trim() : null,
        refundAmount,
        actionType === 'REFUND' ? 'PENDING' : 'NONE',
      ]
    );

    const returnRecord = returnInsert.rows[0];

    await client.query(
      `UPDATE material_enquiries
       SET return_status = 'REQUESTED',
           return_reason = $1,
           return_action = $2,
           return_requested_at = NOW(),
           return_details = $3::jsonb,
           updated_at = NOW()
       WHERE id = $4`,
      [
        normalizedReason,
        actionType,
        JSON.stringify(returnRecord),
        order.id,
      ]
    );

    await addMaterialOrderEvent(client, {
      orderId: order.id,
      status: order.status,
      title: `${actionType === 'REFUND' ? 'Return & Refund' : 'Product Replacement'} Requested`,
      note: `Customer requested ${actionType} for reason: "${normalizedReason}". Details: ${description || 'No additional note'}. ${proofImages.length ? `(${proofImages.length} proof photos attached)` : ''}`,
      actorRole: 'user',
      actorId: actor.id,
      actorName: actor.name || order.user_name || 'Customer',
    });

    await client.query('COMMIT');

    deliverReturnSubmissionEmails({
      order,
      returnRecord,
      customerEmail: actor.email,
      customerName: actor.name,
    }).catch((e) => console.error('[return submission email error]:', e));

    return NextResponse.json({ success: true, data: returnRecord }, { status: 201 });
  } catch (err) {
    try { await client.query('ROLLBACK'); } catch {}
    console.error('[return POST error]:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  } finally {
    client.release();
  }
}

// ── PATCH: Admin / Supplier updates Return status ─────────────────────────────
export async function PATCH(req, { params }) {
  const client = await pool.connect();
  try {
    await ensureMaterialOrderSchema();
    await ensureCashbackSchema();
    const resolvedParams = await params;
    const orderId = Number(resolvedParams?.id);

    const actor = resolveActor(req);
    if (!actor || !['admin', 'supplier'].includes(actor.role)) {
      return NextResponse.json({ success: false, error: 'Admin or supplier access required' }, { status: 403 });
    }

    const body = await req.json();
    const { status, admin_notes, pickup_date, action, refund_reference } = body;

    await client.query('BEGIN');

    const orderRes = await client.query(
      `SELECT * FROM material_enquiries WHERE id = $1 FOR UPDATE`,
      [orderId]
    );
    const order = orderRes.rows[0];

    if (!order) {
      await client.query('ROLLBACK');
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }

    if (
      actor.role === 'supplier' &&
      order.accepted_by_supplier_id !== actor.id &&
      order.assigned_entity_id !== actor.id
    ) {
      await client.query('ROLLBACK');
      return NextResponse.json({ success: false, error: 'You are not assigned to this order' }, { status: 403 });
    }

    const returnRes = await client.query(
      `SELECT * FROM product_returns WHERE order_id = $1 ORDER BY id DESC LIMIT 1 FOR UPDATE`,
      [orderId]
    );
    const returnRecord = returnRes.rows[0];

    if (!returnRecord) {
      await client.query('ROLLBACK');
      return NextResponse.json({ success: false, error: 'No return request found for this order' }, { status: 404 });
    }

    // Mark manual UPI / bank refund as processed after ops payout
    if (action === 'mark_refund_processed') {
      if (actor.role !== 'admin') {
        await client.query('ROLLBACK');
        return NextResponse.json({ success: false, error: 'Only admin can mark manual refunds processed' }, { status: 403 });
      }
      if (returnRecord.refund_status !== 'PENDING_MANUAL') {
        await client.query('ROLLBACK');
        return NextResponse.json({ success: false, error: 'No pending manual refund on this return' }, { status: 400 });
      }
      if (!String(refund_reference || '').trim()) {
        await client.query('ROLLBACK');
        return NextResponse.json({ success: false, error: 'Refund transaction reference is required' }, { status: 400 });
      }
      const refundNote = [admin_notes, `Refund reference: ${String(refund_reference).trim()}`].filter(Boolean).join(' | ');
      const updatedReturn = await client.query(
        `UPDATE product_returns
            SET refund_status = 'PROCESSED',
                admin_notes = COALESCE($1, admin_notes),
                updated_at = NOW()
          WHERE id = $2
          RETURNING *`,
        [refundNote, returnRecord.id]
      );
      await client.query(
        `UPDATE material_enquiries
            SET return_details = $1::jsonb,
                updated_at = NOW()
          WHERE id = $2`,
        [JSON.stringify(updatedReturn.rows[0]), order.id]
      );
      await addMaterialOrderEvent(client, {
        orderId: order.id,
        status: order.status,
        title: 'Manual Refund Marked Processed',
        note: refundNote,
        actorRole: actor.role,
        actorId: actor.id,
        actorName: actor.name || 'Admin',
      });
      await client.query('COMMIT');
      return NextResponse.json({ success: true, message: 'Manual refund marked as processed' });
    }

    if (!PATCH_STATUSES.includes(status)) {
      await client.query('ROLLBACK');
      return NextResponse.json({ success: false, error: 'Invalid return status' }, { status: 400 });
    }

    if (returnRecord.status === 'COMPLETED' || returnRecord.status === 'REJECTED') {
      await client.query('ROLLBACK');
      return NextResponse.json(
        { success: false, error: `Return is already ${returnRecord.status} and cannot be changed` },
        { status: 409 }
      );
    }

    if (!RETURN_TRANSITIONS[returnRecord.status]?.includes(status)) {
      await client.query('ROLLBACK');
      return NextResponse.json({ success: false, error: `Cannot change return from ${returnRecord.status} to ${status}` }, { status: 409 });
    }
    if ((status === 'REJECTED' || status === 'INSPECTED' || status === 'PROCESSING') && !String(admin_notes || '').trim()) {
      await client.query('ROLLBACK');
      return NextResponse.json({ success: false, error: 'Add a review note for this decision' }, { status: 400 });
    }
    if (status === 'COMPLETED' && returnRecord.action_type === 'REFUND' &&
      Number(order.grand_total || 0) > 0 && order.payment_status !== 'PAID' && Number(order.amount_received || 0) <= 0) {
      await client.query('ROLLBACK');
      return NextResponse.json({ success: false, error: 'Verify the collected payment before completing the refund' }, { status: 409 });
    }

    const updatedReturnRes = await client.query(
      `UPDATE product_returns
       SET status = $1,
           admin_notes = COALESCE($2, admin_notes),
           pickup_date = COALESCE($3::DATE, pickup_date),
           updated_at = NOW()
       WHERE id = $4
       RETURNING *`,
      [status, admin_notes || null, pickup_date || null, returnRecord.id]
    );
    let latestReturn = updatedReturnRes.rows[0] || { ...returnRecord, status };

    await client.query(
      `UPDATE material_enquiries
       SET return_status = $1,
           return_details = $2::jsonb,
           updated_at = NOW()
       WHERE id = $3`,
      [status, JSON.stringify(latestReturn), order.id]
    );

    let refundProcessed = false;

    if (status === 'COMPLETED' && returnRecord.action_type === 'REFUND') {
      await reverseOrderCashback({
        orderId: order.id,
        reason: `Order returned (${order.order_reference || order.id})`,
        client,
      });

      const refundAmt = Number(returnRecord.refund_amount) || computeRefundAmount(order);
      const preference = returnRecord.refund_preference || 'WALLET';

      if (preference === 'WALLET') {
        // Restore any wallet portion used at purchase, then credit the remaining paid amount.
        await releaseWalletRedeem(order.id, client);
        const alreadyRestored = Number(order.wallet_used) || 0;
        const onlinePortion = Math.max(0, Math.round((refundAmt - alreadyRestored) * 100) / 100);
        if (onlinePortion > 0 && order.user_id) {
          await creditWalletRefund(client, {
            userId: order.user_id,
            orderId: order.id,
            orderReference: order.order_reference,
            amount: onlinePortion,
          });
        } else if (refundAmt > 0 && order.user_id && alreadyRestored <= 0) {
          await creditWalletRefund(client, {
            userId: order.user_id,
            orderId: order.id,
            orderReference: order.order_reference,
            amount: refundAmt,
          });
        }
        const processed = await client.query(
          `UPDATE product_returns SET refund_status = 'PROCESSED', updated_at = NOW() WHERE id = $1 RETURNING *`,
          [returnRecord.id]
        );
        latestReturn = processed.rows[0] || latestReturn;
        refundProcessed = true;
      } else {
        // UPI / original-method: mark pending for ops; wallet portion still restored.
        await releaseWalletRedeem(order.id, client);
        const pending = await client.query(
          `UPDATE product_returns SET refund_status = 'PENDING_MANUAL', updated_at = NOW() WHERE id = $1 RETURNING *`,
          [returnRecord.id]
        );
        latestReturn = pending.rows[0] || latestReturn;
      }

      await client.query(
        `UPDATE material_enquiries
            SET status = 'returned',
                return_details = $1::jsonb,
                updated_at = NOW()
          WHERE id = $2`,
        [JSON.stringify(latestReturn), order.id]
      );
    }

    const eventTitles = {
      APPROVED: 'Return Request Approved',
      PICKED_UP: 'Material Picked Up from Site',
      INSPECTED: 'Returned Material Inspected',
      PROCESSING: 'Refund or Replacement Processing',
      COMPLETED:
        returnRecord.action_type === 'REFUND'
          ? (refundProcessed ? 'Return Refund Completed' : 'Return Completed — Manual Refund Pending')
          : 'Replacement Dispatched & Completed',
      REJECTED: 'Return Request Rejected',
    };

    await addMaterialOrderEvent(client, {
      orderId: order.id,
      status: status === 'COMPLETED' && returnRecord.action_type === 'REFUND' ? 'returned' : order.status,
      title: eventTitles[status] || `Return status: ${status}`,
      note: admin_notes ? `Notes: ${admin_notes}` : `Return has been marked as ${status}.`,
      actorRole: actor.role,
      actorId: actor.id,
      actorName: actor.name || actor.shop_name || 'Admin',
    });

    await client.query('COMMIT');

    deliverReturnStatusUpdateEmail({
      order: {
        ...order,
        status: status === 'COMPLETED' && returnRecord.action_type === 'REFUND' ? 'returned' : order.status,
      },
      returnRecord: { ...returnRecord, status },
      newStatus: status,
      adminNotes: admin_notes,
      customerEmail: order.user_email,
      customerName: order.user_name,
    }).catch((e) => console.error('[return status update email error]:', e));

    return NextResponse.json({
      success: true,
      message: `Return updated to ${status}`,
      refundProcessed,
    });
  } catch (err) {
    try { await client.query('ROLLBACK'); } catch {}
    console.error('[return PATCH error]:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  } finally {
    client.release();
  }
}
