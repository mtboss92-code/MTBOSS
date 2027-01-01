import pool from '@/lib/db';
import {
  extractSafePayUFields,
  logSafePayUResponse,
  mapPayUUserMessage,
  verifyPayUPayment,
  verifyPayUResponse,
  getPayUConfig,
} from '@/lib/payu';
import {
  computeNextRecheckAt,
  ensurePayUIntentSchema,
  markPayUEventProcessed,
  recordPayUEvent,
  recordPayUStatusHistory,
  updateIntentGatewaySnapshot,
} from '@/lib/payu-intents';
import { ensurePackageSchema, getPackageById } from '@/lib/packages';
import { ensureMaterialOrderSchema } from '@/lib/material-orders';
import { ensureShopVendorCommissionsSchema } from '@/lib/shop-commissions';
import { ensureCashbackSchema, snapshotOrderCashback } from '@/lib/cashback/service';
import { releaseWalletRedeem, reserveWalletRedeem } from '@/lib/wallet/redeem';
import { recordStockMovement } from '@/lib/stock-movements';
import {
  deliverPaymentInvoice,
  deliverMaterialOrderReceipt,
  notifyAdminSubmission,
} from '@/lib/customer-communications';

function amountsMatch(a, b) {
  return Number(a).toFixed(2) === Number(b).toFixed(2);
}

function buildEventKey(source, fields) {
  const txnid = String(fields.txnid || '');
  const mihpayid = String(fields.mihpayid || '');
  const status = String(fields.status || '');
  const unmapped = String(fields.unmappedstatus || '');
  return `${source}:${txnid}:${mihpayid}:${status}:${unmapped}`;
}

async function withDbTimeout(work, timeoutMs = 10000) {
  return Promise.race([
    work(),
    new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Database timeout while processing PayU payment')), timeoutMs);
    }),
  ]);
}

async function schedulePendingRecheck(txnid, currentRecheckCount, client = pool) {
  const count = Number(currentRecheckCount || 0);
  const next = computeNextRecheckAt(count);
  await client.query(
    `UPDATE payu_payment_intents
     SET next_recheck_at = $2
     WHERE txnid = $1`,
    [txnid, next]
  );
}

async function applyIntentPaidSideEffects(client, intent, fields, paymentNoticeHolder) {
  if (intent.purpose === 'booking_final') {
    await client.query(
      `UPDATE service_bookings
       SET status = 'COMPLETED', user_status = 'COMPLETED', payment_status = 'PAID',
           user_paid_amount = COALESCE(user_paid_amount, 0) + $1,
           payment_gateway = 'PAYU', payment_gateway_id = $2,
           payment_completed_at = NOW(), completed_at = NOW()
       WHERE id = $3 AND status = 'AWAITING_PAYMENT'`,
      [intent.amount, String(fields.mihpayid || ''), intent.entity_id]
    );
  } else if (
    intent.purpose === 'vendor_package'
    || intent.purpose === 'vendor_registration'
    || intent.purpose === 'supplier_package'
    || intent.purpose === 'supplier_registration'
  ) {
    await ensurePackageSchema();
    const pkg = await getPackageById(intent.package_id);
    if (!pkg) throw new Error('Paid package no longer exists');
    const table = intent.purpose.startsWith('vendor_') ? 'vendors' : 'suppliers';
    await client.query(
      `UPDATE ${table}
       SET package_id = $1, package_name = $2, package_price = $3,
           package_duration_months = $4, package_purchased_at = NOW(), package_status = 'pending'
       WHERE id = $5`,
      [pkg.id, pkg.name, pkg.price, pkg.duration_months, intent.entity_id]
    );
    if (intent.purpose === 'vendor_registration') {
      await client.query(
        `UPDATE vendors
         SET verification_status = 'pending', status = 'inactive', updated_at = NOW()
         WHERE id = $1 AND verification_status = 'payment_pending'`,
        [intent.entity_id]
      );
    }
  } else if (intent.purpose === 'shop_order') {
    await ensureMaterialOrderSchema();
    let orderIds = (intent.package_id ? intent.package_id.split(',') : [String(intent.entity_id)])
      .map((id) => Number(id))
      .filter((id) => Number.isInteger(id) && id > 0);

    const draftResult = await client.query(
      'SELECT * FROM shop_checkout_drafts WHERE id = $1 AND txnid = $2 FOR UPDATE',
      [intent.entity_id, intent.txnid]
    );
    const draft = draftResult.rows[0];
    if (draft) {
      const stagedOrders = Array.isArray(draft.payload?.orders) ? draft.payload.orders : [];
      const stagedTotal = stagedOrders.reduce((sum, row) => sum + Number(row.grand_total || 0), 0);
      if (!['PENDING', 'FAILED', 'CANCELLED'].includes(String(draft.status).toUpperCase())
        || Number(draft.user_id) <= 0
        || String(draft.txnid) !== String(intent.txnid)
        || !amountsMatch(draft.amount, intent.amount)
        || !stagedOrders.length
        || !amountsMatch(stagedTotal, draft.amount)) {
        throw new Error('Online checkout draft is missing, already completed, or does not match the verified payment.');
      }
      await ensureShopVendorCommissionsSchema();
      const createdIds = [];
      for (const [orderIndex, savedRow] of stagedOrders.entries()) {
        const row = { ...savedRow };
        const orderReference = `MO-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
        delete row.id;
        delete row.created_at;
        delete row.updated_at;
        row.user_id = draft.user_id;
        row.order_reference = orderReference;
        row.payment_method = String(row.payment_method || '').toUpperCase() === 'WALLET' ? 'WALLET' : 'ONLINE';
        row.payment_status = 'PENDING';
        row.payment_gateway = 'PAYU';
        row.payment_gateway_id = String(fields.mihpayid || fields.txnid || '');
        const columns = Object.keys(row).filter((key) => /^[a-z_][a-z0-9_]*$/i.test(key));
        const values = columns.map((key) => row[key]);
        const inserted = await client.query(
          `INSERT INTO material_enquiries (${columns.map((key) => `"${key}"`).join(', ')})
           VALUES (${values.map((_, index) => `$${index + 1}`).join(', ')}) RETURNING id`,
          values
        );
        const orderId = Number(inserted.rows[0].id);
        createdIds.push(orderId);
        if (Number(row.wallet_used) > 0) {
          const payableAmount = Math.max(0, Number(row.product_total || 0) - Number(row.coupon_discount || 0) + Number(row.shipping_cost || 0));
          const redemption = await reserveWalletRedeem({ client, orderId, userId: draft.user_id, amount: Number(row.wallet_used), payableAmount, hasCoupon: Number(row.coupon_discount || 0) > 0 });
          if (redemption.success) await client.query('UPDATE material_enquiries SET wallet_redeem_status=$1 WHERE id=$2', [redemption.status, orderId]);
        }
        const categoryResult = await client.query(
          'SELECT id FROM shop_categories WHERE LOWER(TRIM(name))=LOWER(TRIM($1)) LIMIT 1',
          [row.category_name]
        );
        await snapshotOrderCashback({
          orderId,
          userId: draft.user_id,
          items: [{
            product_id: row.product_id || null,
            category_id: categoryResult.rows[0]?.id || null,
            category_name: row.category_name,
            price: Number(row.indicative_unit_price) || 0,
            quantity: Number.parseFloat(String(row.quantity_text || '')) || 1,
            total: Number(row.product_total) || 0,
          }],
          subtotal: Number(row.product_total) || 0,
          couponDiscount: Number(row.coupon_discount) || 0,
          hasCoupon: Number(row.coupon_discount) > 0,
          walletUsed: Number(row.wallet_used) || 0,
          client,
        });
        await client.query(
          `INSERT INTO material_order_events (order_id, status, title, note, actor_role, actor_id, actor_name)
           VALUES ($1, 'open', 'Order placed', 'PayU payment verified and order confirmed.', 'system', $2, 'PayU Payment Gateway')`,
          [orderId, draft.user_id]
        );
      }
      for (const commission of (draft.payload?.commissions || [])) {
        const orderId = createdIds[Number(commission.order_index)];
        if (!orderId) continue;
        await client.query(
          `INSERT INTO shop_vendor_commissions
             (order_id, vendor_id, product_id, order_amount, commission_percent_applied, commission_amount, status, rate_source)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
          [orderId, commission.vendor_id, commission.product_id, commission.order_amount, commission.commission_percent_applied, commission.commission_amount, commission.status || 'pending', commission.rate_source || 'default']
        );
      }
      orderIds = createdIds;
      await client.query(`UPDATE shop_checkout_drafts SET status='PAID', completed_at=NOW() WHERE id=$1`, [draft.id]);
    }

    const pendingOrders = await client.query(
      `SELECT id, order_reference, product_id, variant_id, quantity_text, order_intent
       FROM material_enquiries
       WHERE id = ANY($1::int[]) AND UPPER(COALESCE(payment_status, 'PENDING')) <> 'PAID'
       FOR UPDATE`,
      [orderIds]
    );
    for (const order of pendingOrders.rows) {
      if (!order.product_id || !['buy', 'cart'].includes(order.order_intent)) continue;
      const quantity = Math.max(1, Math.round(Number.parseFloat(String(order.quantity_text || '')) || 1));
      if (order.variant_id) {
        const stock = await client.query('SELECT quantity FROM product_variants WHERE id = $1 FOR UPDATE', [order.variant_id]);
        if (!stock.rows[0]) continue;
        const before = Number(stock.rows[0].quantity);
        const after = Math.max(0, before - quantity);
        await client.query(`UPDATE product_variants SET quantity=$1, stock_status=$2, updated_at=NOW() WHERE id=$3`, [after, after <= 0 ? 'out_of_stock' : after <= 5 ? 'low_stock' : 'in_stock', order.variant_id]);
        await recordStockMovement({ clientOrPool: client, productId: order.product_id, variantId: order.variant_id, changeType: 'order_deduction', quantityChange: -quantity, quantityBefore: before, quantityAfter: after, reason: `Order #${order.order_reference} paid via PayU`, userRole: 'customer' });
      } else {
        const stock = await client.query('SELECT quantity, low_stock_threshold FROM supplier_materials WHERE id = $1 FOR UPDATE', [order.product_id]);
        if (!stock.rows[0]) continue;
        const before = Number(stock.rows[0].quantity);
        const after = Math.max(0, before - quantity);
        const threshold = Number(stock.rows[0].low_stock_threshold) || 10;
        await client.query('UPDATE supplier_materials SET quantity=$1, stock_status=$2, updated_at=NOW() WHERE id=$3', [after, after <= 0 ? 'out_of_stock' : after <= threshold ? 'low_stock' : 'in_stock', order.product_id]);
        await recordStockMovement({ clientOrPool: client, productId: order.product_id, variantId: null, changeType: 'order_deduction', quantityChange: -quantity, quantityBefore: before, quantityAfter: after, reason: `Order #${order.order_reference} paid via PayU`, userRole: 'customer' });
      }
    }

    await client.query(
      `UPDATE material_enquiries
       SET payment_status = 'PAID',
           payment_gateway = 'PAYU',
           payment_gateway_id = $1,
           payment_completed_at = NOW()
       WHERE id = ANY($2::int[])`,
      [String(fields.mihpayid || fields.txnid || ''), orderIds]
    );

    for (const ordId of orderIds) {
      await client.query(
        `INSERT INTO material_order_events (order_id, status, title, note, actor_role, actor_name)
         VALUES ($1, 'open', 'Payment confirmed', $2, 'system', 'PayU Payment Gateway')`,
        [
          ordId,
          `Online payment of ₹${Number(intent.amount).toLocaleString('en-IN')} confirmed via PayU (${fields.mode || 'Online'}). Txn ID: ${fields.mihpayid || fields.txnid}`,
        ]
      ).catch(() => {});
    }

    const primaryOrder = await client.query(
      `SELECT me.user_name, me.user_email, me.user_phone, me.order_reference, me.category_name, me.material_type,
              me.quantity_text, me.order_unit, me.selected_city, me.delivery_address, me.delivery_date,
              BOOL_OR(COALESCE(me.is_free_tier_order, FALSE)) AS is_free_tier_order,
              MAX(me.free_tier_vendor_id) AS free_tier_vendor_id,
              MAX(s.shop_name) AS supplier_shop_name,
              MAX(s.phone) AS supplier_phone,
              MAX(s.email) AS supplier_email
       FROM material_enquiries me
       LEFT JOIN suppliers s ON s.id = me.free_tier_vendor_id
       WHERE me.id = ANY($1::int[])
       GROUP BY me.user_name, me.user_email, me.user_phone, me.order_reference, me.category_name, me.material_type,
                me.quantity_text, me.order_unit, me.selected_city, me.delivery_address, me.delivery_date, me.id
       ORDER BY me.id`,
      [orderIds]
    );

    if (primaryOrder.rows[0]) {
      const rows = primaryOrder.rows;
      const o = rows[0];
      const itemSummary = rows
        .map((row) => [row.material_type || row.category_name, row.quantity_text].filter(Boolean).join(' · '))
        .join(' | ')
        .slice(0, 240);
      const orderReferences = rows.map((row) => row.order_reference).filter(Boolean).join(', ');
      paymentNoticeHolder.current = {
        name: o.user_name,
        email: o.user_email,
        phone: o.user_phone,
        reference: orderReferences || o.order_reference || fields.txnid,
        service: itemSummary || `Material Order (${o.material_type || o.category_name})`,
        amount: intent.amount,
        itemSummary,
        orderReferences,
        adminType: o.is_free_tier_order ? '⚠️ Free Vendor Product Order' : 'material order',
        adminDetails: o.is_free_tier_order ? {
          'Vendor Tier': '1 Month Free Trial (Unpaid)',
          'Vendor Shop': o.supplier_shop_name || 'N/A',
          'Vendor Phone': o.supplier_phone || 'N/A',
          'VENDOR NOTICE': 'Contact vendor to buy Paid Plan before payout!',
        } : {},
        materialReceipt: {
          email: o.user_email,
          customerName: o.user_name,
          phone: o.user_phone,
          category: o.category_name,
          material: o.material_type,
          quantity: o.quantity_text,
          unit: o.order_unit,
          city: o.selected_city,
          orderReference: o.order_reference,
          deliveryAddress: o.delivery_address,
          amount: intent.amount,
          paymentMethod: 'Online Payment (PAID - PayU)',
          deliveryDate: o.delivery_date,
        },
      };
    }
  } else if (intent.purpose === 'franchise_registration') {
    await client.query(
      `UPDATE franchises
       SET payment_status = 'PAID',
           registration_fee = $1,
           payment_gateway = 'PAYU',
           payment_gateway_id = $2,
           payment_completed_at = NOW()
       WHERE id = $3`,
      [intent.amount, String(fields.mihpayid || ''), intent.entity_id]
    );
  }

  const redemption = await client.query(`UPDATE coupon_redemptions SET status='redeemed', payment_id=$1, redeemed_at=NOW(), updated_at=NOW()
    WHERE payment_order_id=$2 AND status='reserved' RETURNING coupon_id`, [String(fields.mihpayid || ''), intent.txnid]);
  if (redemption.rows[0]) {
    await client.query(`UPDATE private_registration_coupons SET usage_count=usage_count+1,
      status=CASE WHEN usage_count+1 >= total_usage_limit THEN 'used' ELSE status END, updated_at=NOW() WHERE id=$1`, [redemption.rows[0].coupon_id]);
    await client.query("INSERT INTO coupon_audit_log(coupon_id,action,details) VALUES($1,'redeemed',$2)", [redemption.rows[0].coupon_id, JSON.stringify({ txnid:intent.txnid, paymentId:String(fields.mihpayid||'') })]);
  }

  await client.query(
    `UPDATE payu_payment_intents
     SET status = 'PAID', gateway_id = $1, mihpayid = $1, completed_at = NOW(),
         next_recheck_at = NULL, last_verified_at = NOW()
     WHERE id = $2`,
    [String(fields.mihpayid || ''), intent.id]
  );

  if (!paymentNoticeHolder.current) {
    if (intent.purpose === 'booking_final') {
      const recipient = await client.query(
        `SELECT sb.user_name AS name, sb.user_email AS email, sb.user_phone AS phone,
                sb.booking_reference AS reference,
                COALESCE(qs.label, sb.service_subcategory, 'Service booking') AS service
         FROM service_bookings sb LEFT JOIN quick_services qs ON qs.id = sb.quick_service_id
         WHERE sb.id = $1`,
        [intent.entity_id]
      );
      paymentNoticeHolder.current = { ...recipient.rows[0], amount: intent.amount };
    } else if (
      intent.purpose.startsWith('vendor_')
      || intent.purpose.startsWith('supplier_')
      || intent.purpose === 'franchise_registration'
    ) {
      const table = intent.purpose.startsWith('vendor_')
        ? 'vendors'
        : intent.purpose.startsWith('supplier_')
          ? 'suppliers'
          : 'franchises';
      const nameColumn = table === 'vendors' ? 'vendor_name' : table === 'suppliers' ? 'shop_name' : 'name';
      const recipient = await client.query(
        `SELECT ${nameColumn} AS name, email, phone FROM ${table} WHERE id = $1`,
        [intent.entity_id]
      );
      const packageName = intent.purpose === 'franchise_registration'
        ? 'Franchise registration'
        : ((await getPackageById(intent.package_id))?.name || intent.purpose.replaceAll('_', ' '));
      paymentNoticeHolder.current = {
        ...recipient.rows[0],
        amount: intent.amount,
        reference: fields.txnid,
        service: packageName,
      };
    }
  }
}

async function applyIntentFailed(client, intent, fields) {
  await client.query(
    `UPDATE payu_payment_intents
     SET status = 'FAILED',
         next_recheck_at = NULL,
         gateway_id = COALESCE($2, gateway_id),
         mihpayid = COALESCE($2, mihpayid),
         completed_at = COALESCE(completed_at, NOW())
     WHERE id = $1 AND status <> 'PAID'`,
    [intent.id, String(fields.mihpayid || '') || null]
  );

  if (intent.purpose === 'shop_order') {
    const draftResult = await client.query(
      'SELECT id,status FROM shop_checkout_drafts WHERE id=$1 AND txnid=$2 FOR UPDATE',
      [intent.entity_id, intent.txnid]
    );
    if (draftResult.rows[0]) {
      const failedStatus = String(fields.status || '').toLowerCase() === 'cancelled' ? 'CANCELLED' : 'FAILED';
      await client.query(`UPDATE shop_checkout_drafts SET status=$1, completed_at=NOW() WHERE id=$2 AND status='PENDING'`, [failedStatus, intent.entity_id]);
    } else {
      // Compatibility cleanup for intents created before checkout drafts were deployed.
      const orderIds = (intent.package_id ? intent.package_id.split(',') : [String(intent.entity_id)])
      .map((id) => Number(id))
      .filter((id) => Number.isInteger(id) && id > 0);
      const failedOrders = await client.query(
        `SELECT id FROM material_enquiries
         WHERE id = ANY($1::int[]) AND payment_status NOT IN ('PAID', 'FAILED')
         FOR UPDATE`,
        [orderIds]
      );
      for (const order of failedOrders.rows) await releaseWalletRedeem(order.id, client);
      await client.query(`DELETE FROM material_enquiries WHERE id = ANY($1::int[]) AND payment_status NOT IN ('PAID', 'FAILED')`, [orderIds]);
    }
  }
  if (intent.purpose === 'franchise_registration') {
    await client.query(
      `UPDATE franchises
       SET payment_status = 'FAILED'
       WHERE id = $1 AND payment_status <> 'PAID'`,
      [intent.entity_id]
    );
  }
  await client.query(`UPDATE coupon_redemptions SET status='released', updated_at=NOW()
    WHERE payment_order_id=$1 AND status='reserved'`, [intent.txnid]);
}

async function fulfillInitialBooking(client, fields, verified) {
  const bookingResult = await client.query(
    `SELECT id, booking_reference, user_name, user_email, user_phone, service_city, service_subcategory,
            quick_service_id, base_amount, total_amount, slot_type, time_slot_id, payment_status, payment_txnid
     FROM service_bookings
     WHERE payment_txnid = $1
     FOR UPDATE`,
    [String(fields.txnid || '')]
  );
  const booking = bookingResult.rows[0];

  if (!booking || String(booking.id) !== String(fields.udf1 || '')) {
    return { ok: false, reason: 'booking_mismatch', userStatus: 'failed', message: 'Booking could not be matched to this payment.' };
  }

  if (!amountsMatch(fields.amount, booking.total_amount)) {
    return { ok: false, reason: 'amount_mismatch', userStatus: 'failed', message: 'Payment amount verification failed.', booking };
  }

  if (booking.payment_status === 'PAID') {
    return {
      ok: true,
      alreadyPaid: true,
      userStatus: 'success',
      booking,
      message: null,
      paymentNotice: null,
    };
  }

  if (verified.outcome === 'success') {
    const vendors = await client.query(
      `SELECT DISTINCT v.id
       FROM vendors v
       JOIN vendor_services vs
         ON vs.vendor_id = v.id
        AND vs.quick_service_id = $2
        AND vs.is_active = TRUE
       WHERE LOWER(TRIM(v.city)) = LOWER(TRIM($1))
         AND v.is_approved = TRUE
         AND LOWER(COALESCE(v.status, 'active')) IN ('active', 'approved')
         AND COALESCE(v.verification_status, 'verified') IN ('verified', 'approved')
         AND v.package_status = 'active'
         AND (v.package_expires_at IS NULL OR v.package_expires_at > NOW())`,
      [booking.service_city, booking.quick_service_id]
    );

    const nextStatus = vendors.rows.length > 0
      ? 'WAITING_FOR_VENDOR_ACCEPTANCE'
      : 'WAITING_FOR_ADMIN_ASSIGNMENT';

    await client.query(
      `UPDATE service_bookings
       SET status = $1, user_status = $2, payment_status = 'PAID',
           user_paid_amount = COALESCE(user_paid_amount, 0) + total_amount,
           payment_gateway = 'PAYU',
           payment_gateway_id = $3, payment_completed_at = NOW()
       WHERE id = $4`,
      [nextStatus, nextStatus, String(fields.mihpayid || verified.mihpayid || ''), booking.id]
    );

    for (const vendor of vendors.rows) {
      await client.query(
        `INSERT INTO service_notifications
           (booking_id, vendor_id, notification_type, title, message, is_read, created_at)
         SELECT $1, $2, 'new_booking', 'New Service Request', $3, FALSE, NOW()
         WHERE NOT EXISTS (
           SELECT 1 FROM service_notifications
           WHERE booking_id = $1 AND vendor_id = $2 AND notification_type = 'new_booking'
         )`,
        [booking.id, vendor.id, `New ${booking.user_name} booking in ${booking.service_city}. Base: ₹${booking.base_amount}`]
      );
    }

    const serviceResult = await client.query('SELECT label FROM quick_services WHERE id = $1', [booking.quick_service_id]);
    const paymentNotice = {
      name: booking.user_name,
      email: booking.user_email,
      phone: booking.user_phone,
      service: serviceResult.rows[0]?.label || booking.service_subcategory || 'Service booking',
      amount: booking.total_amount,
      reference: booking.booking_reference,
    };

    return {
      ok: true,
      userStatus: 'success',
      booking,
      paymentNotice,
      message: null,
    };
  }

  if (verified.outcome === 'pending') {
    await client.query(
      `UPDATE service_bookings
       SET payment_status = 'PENDING'
       WHERE id = $1 AND payment_status <> 'PAID'`,
      [booking.id]
    );
    return {
      ok: true,
      userStatus: 'pending',
      booking,
      message: mapPayUUserMessage({ ...fields, status: 'pending', unmappedstatus: 'pending' }, { reference: booking.booking_reference }).message,
    };
  }

  if (booking.payment_status === 'PENDING') {
    await client.query(
      `UPDATE service_bookings
       SET status = 'PAYMENT_FAILED', user_status = 'PAYMENT_FAILED', payment_status = 'FAILED'
       WHERE id = $1`,
      [booking.id]
    );

    if (booking.slot_type === 'free' && booking.time_slot_id) {
      await client.query(
        `UPDATE free_time_slots
         SET current_bookings = GREATEST(COALESCE(current_bookings, 0) - 1, 0),
             is_available = TRUE
         WHERE id = $1`,
        [booking.time_slot_id]
      );
    }
  }

  return {
    ok: true,
    userStatus: 'failed',
    booking,
    message: mapPayUUserMessage(fields, { reference: booking.booking_reference }).message,
  };
}

/**
 * Deliver invoices/emails/admin alerts after the HTTP response.
 * Call only via next/server `after()` or a background worker.
 */
export async function runPayUPostPaymentJobs(jobs = []) {
  for (const job of jobs) {
    try {
      if (job.type === 'invoice') {
        await deliverPaymentInvoice(job.invoice);
        await notifyAdminSubmission(job.admin);
      } else if (job.type === 'material_receipt') {
        await deliverMaterialOrderReceipt(job.payload);
      }
    } catch (error) {
      console.error('[PayU] Background post-payment job failed:', error?.message || error);
    }
  }
}

function collectPostPaymentJobs(paymentNotice, fields, extra = {}) {
  const jobs = [];
  if (!paymentNotice) return jobs;

  if (paymentNotice.materialReceipt) {
    jobs.push({ type: 'material_receipt', payload: paymentNotice.materialReceipt });
  }

  const invoice = {
    customerName: paymentNotice.name,
    email: paymentNotice.email,
    phone: paymentNotice.phone,
    service: paymentNotice.service,
    amount: paymentNotice.amount,
    reference: paymentNotice.reference || fields.txnid,
    paymentId: String(fields.mihpayid || ''),
    paymentMethod: 'PayU',
  };

  jobs.push({
    type: 'invoice',
    invoice,
    admin: {
      type: extra.adminType || paymentNotice.adminType || 'successful payment',
      name: invoice.customerName,
      phone: invoice.phone,
      email: invoice.email,
      reference: invoice.reference,
      details: {
        Service: invoice.service,
        Amount: `INR ${invoice.amount}`,
        'Payment ID': invoice.paymentId,
        ...(paymentNotice.adminDetails || {}),
        ...(extra.adminDetails || {}),
      },
    },
  });

  return jobs;
}

/**
 * Core verified fulfillment. Marks PAID only after Verify Payment confirms success
 * (or when skipVerify is false and verify returns success). Idempotent.
 */
export async function processVerifiedPayUPayment({
  fields,
  source = 'callback',
  actor = 'system',
  skipHashCheck = false,
  requireVerify = true,
}) {
  await ensurePayUIntentSchema();
  const safeFields = logSafePayUResponse(source, fields);
  const { key } = getPayUConfig();

  if (!skipHashCheck) {
    if (String(fields.key || '') !== key || !verifyPayUResponse(fields)) {
      return {
        ok: false,
        userStatus: 'failed',
        message: 'Payment response verification failed.',
        reason: 'invalid_hash',
        safeFields,
        backgroundJobs: [],
      };
    }
  }

  const eventKey = buildEventKey(source, fields);
  const eventResult = await recordPayUEvent({
    txnid: fields.txnid,
    source,
    eventKey,
    status: fields.status,
    unmappedstatus: fields.unmappedstatus,
    mihpayid: fields.mihpayid,
    amount: fields.amount,
    payloadSafe: safeFields,
  });

  if (eventResult.event?.processed && source !== 'admin_recheck' && source !== 'cron_recheck') {
    return {
      ok: true,
      duplicate: true,
      userStatus: String(fields.status).toLowerCase() === 'success' ? 'success' : 'failed',
      message: null,
      safeFields,
      backgroundJobs: [],
      txnid: fields.txnid,
    };
  }

  let verified = {
    outcome: 'unknown',
    mihpayid: fields.mihpayid || null,
    amount: fields.amount != null ? Number(fields.amount).toFixed(2) : null,
    details: safeFields,
  };

  if (requireVerify) {
    try {
      verified = await verifyPayUPayment(fields.txnid, { timeoutMs: 8000 });
      if (verified.amount && fields.amount && !amountsMatch(verified.amount, fields.amount)) {
        return {
          ok: false,
          userStatus: 'failed',
          message: 'Payment amount verification failed.',
          reason: 'amount_mismatch',
          safeFields: verified.details,
          backgroundJobs: [],
        };
      }
    } catch (error) {
      console.error('[PayU] verify_payment failed:', error?.message || error);
      // Form claimed success but verify timed out → keep pending and recheck later
      const formSuccess = String(fields.status).toLowerCase() === 'success'
        && String(fields.unmappedstatus || '').toLowerCase() !== 'failed';
      verified = {
        outcome: formSuccess ? 'pending' : 'unknown',
        mihpayid: fields.mihpayid || null,
        amount: fields.amount != null ? Number(fields.amount).toFixed(2) : null,
        details: safeFields,
        verifyError: error?.message || String(error),
      };
    }
  } else {
    const formSuccess = String(fields.status).toLowerCase() === 'success'
      && String(fields.unmappedstatus || '').toLowerCase() !== 'failed';
    verified.outcome = formSuccess ? 'success' : (String(fields.status).toLowerCase() === 'pending' ? 'pending' : 'failed');
  }

  // Only treat verified success/captured as PAID
  const effectiveFields = {
    ...fields,
    ...verified.details,
    mihpayid: verified.mihpayid || fields.mihpayid,
    status: verified.outcome === 'success' ? 'success' : fields.status,
  };

  if (verified.outcome === 'success' && fields.udf3 === 'shop_order') {
    // Initialize schemas before taking the payment-intent transaction lock so
    // a cold serverless callback cannot wait on a second pool connection while
    // holding the first one.
    await ensureMaterialOrderSchema();
    await ensureShopVendorCommissionsSchema();
    await ensureCashbackSchema();
  }

  const client = await pool.connect();
  const paymentNoticeHolder = { current: null };
  let result;

  try {
    await withDbTimeout(async () => {
      await client.query('BEGIN');

      if (fields.udf3) {
        const intentResult = await client.query(
          `SELECT * FROM payu_payment_intents WHERE txnid = $1 FOR UPDATE`,
          [String(fields.txnid || '')]
        );
        const intent = intentResult.rows[0];
        const validIntent = intent
          && intent.purpose === fields.udf3
          && String(intent.entity_id) === String(fields.udf1 || '')
          && amountsMatch(intent.amount, fields.amount)
          && String(intent.currency || 'INR').toUpperCase() === 'INR';

        if (!validIntent) {
          await client.query('ROLLBACK');
          result = {
            ok: false,
            userStatus: 'failed',
            message: 'Payment details could not be matched.',
            reason: 'intent_mismatch',
            backgroundJobs: [],
          };
          return;
        }

        await updateIntentGatewaySnapshot(intent.txnid, {
          ...safeFields,
          mihpayid: effectiveFields.mihpayid,
          error_code: safeFields.error,
          error_message: safeFields.error_Message,
          pg_type: safeFields.PG_TYPE,
          last_verified_at: new Date(),
        }, client);

        if (intent.status === 'PAID') {
          await client.query('COMMIT');
          result = {
            ok: true,
            alreadyPaid: true,
            userStatus: 'success',
            intent,
            message: null,
            backgroundJobs: [],
          };
          return;
        }

        if (verified.outcome === 'success') {
          const previous = intent.status;
          await applyIntentPaidSideEffects(client, intent, effectiveFields, paymentNoticeHolder);
          await recordPayUStatusHistory({
            txnid: intent.txnid,
            previousStatus: previous,
            newStatus: 'PAID',
            source,
            actor,
            note: 'Verified success via PayU verify_payment',
            safeDetails: safeFields,
            client,
          });
          await client.query('COMMIT');
          result = {
            ok: true,
            userStatus: 'success',
            intent,
            paymentNotice: paymentNoticeHolder.current,
            message: null,
            backgroundJobs: collectPostPaymentJobs(paymentNoticeHolder.current, effectiveFields),
          };
          return;
        }

        if (verified.outcome === 'pending' || verified.outcome === 'unknown') {
          const previous = intent.status;
          await client.query(
            `UPDATE payu_payment_intents
             SET status = 'PENDING_VERIFICATION', last_verified_at = NOW()
             WHERE id = $1 AND status <> 'PAID'`,
            [intent.id]
          );
          await schedulePendingRecheck(intent.txnid, intent.recheck_count || 0, client);
          await recordPayUStatusHistory({
            txnid: intent.txnid,
            previousStatus: previous,
            newStatus: 'PENDING_VERIFICATION',
            source,
            actor,
            note: verified.verifyError || 'Awaiting PayU confirmation',
            safeDetails: safeFields,
            client,
          });
          await client.query('COMMIT');
          result = {
            ok: true,
            userStatus: 'pending',
            intent,
            message: mapPayUUserMessage({ ...safeFields, status: 'pending' }, { reference: intent.txnid }).message,
            backgroundJobs: [],
          };
          return;
        }

        const previous = intent.status;
        await applyIntentFailed(client, intent, effectiveFields);
        await updateIntentGatewaySnapshot(intent.txnid, {
          ...safeFields,
          mihpayid: effectiveFields.mihpayid,
          error_code: safeFields.error,
          error_message: safeFields.error_Message,
          pg_type: safeFields.PG_TYPE,
          last_verified_at: new Date(),
          next_recheck_at: null,
        }, client);
        await recordPayUStatusHistory({
          txnid: intent.txnid,
          previousStatus: previous,
          newStatus: 'FAILED',
          source,
          actor,
          note: safeFields.error_Message || safeFields.field9 || 'Payment failed',
          safeDetails: safeFields,
          client,
        });
        await client.query('COMMIT');
        result = {
          ok: true,
          userStatus: 'failed',
          intent,
          message: mapPayUUserMessage(safeFields, { reference: intent.txnid }).message,
          backgroundJobs: [],
          errorCategory: mapPayUUserMessage(safeFields).category,
        };
        return;
      }

      // Initial service booking path (no udf3 / intent)
      const bookingResult = await fulfillInitialBooking(client, effectiveFields, verified);
      if (!bookingResult.ok) {
        await client.query('ROLLBACK');
        result = { ...bookingResult, backgroundJobs: [] };
        return;
      }

      await recordPayUStatusHistory({
        txnid: String(fields.txnid),
        previousStatus: bookingResult.booking?.payment_status,
        newStatus: bookingResult.userStatus === 'success' ? 'PAID' : bookingResult.userStatus === 'pending' ? 'PENDING_VERIFICATION' : 'FAILED',
        source,
        actor,
        note: bookingResult.message,
        safeDetails: safeFields,
        client,
      });

      await client.query('COMMIT');
      result = {
        ...bookingResult,
        backgroundJobs: bookingResult.userStatus === 'success'
          ? collectPostPaymentJobs(bookingResult.paymentNotice, effectiveFields, {
            adminType: 'paid service booking',
            adminDetails: { City: bookingResult.booking?.service_city },
          })
          : [],
      };
    }, 12000);
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch {}
    console.error('[PayU] fulfillment error:', error);
    result = {
      ok: false,
      userStatus: 'failed',
      message: 'Unable to verify the payment response.',
      reason: 'exception',
      backgroundJobs: [],
      error: error?.message,
    };
  } finally {
    client.release();
  }

  if (result?.ok !== false) {
    await markPayUEventProcessed(eventKey).catch(() => {});
  }

  return {
    ...result,
    safeFields,
    txnid: fields.txnid,
    verifiedOutcome: verified.outcome,
  };
}

/**
 * Recheck a txnid via Verify Payment API and fulfill if captured.
 * Used by cron and admin actions. Never marks paid from client-supplied status.
 */
export async function recheckPayUTxn(txnid, { source = 'cron_recheck', actor = 'system' } = {}) {
  await ensurePayUIntentSchema();
  const id = String(txnid || '').trim();
  if (!id) throw new Error('txnid is required');

  const verified = await verifyPayUPayment(id, { timeoutMs: 10000 });

  const intentResult = await pool.query(
    `SELECT * FROM payu_payment_intents WHERE txnid = $1`,
    [id]
  );
  const intent = intentResult.rows[0];

  let fields;
  if (intent) {
    fields = {
      key: getPayUConfig().key,
      txnid: id,
      amount: Number(intent.amount).toFixed(2),
      productinfo: intent.purpose,
      firstname: '',
      email: '',
      status: verified.outcome === 'success' ? 'success' : verified.outcome === 'failed' ? 'failure' : 'pending',
      unmappedstatus: verified.unmappedstatus || verified.rawStatus,
      mihpayid: verified.mihpayid || intent.gateway_id || '',
      udf1: String(intent.entity_id),
      udf2: '',
      udf3: intent.purpose,
      udf4: intent.package_id || '',
      udf5: '',
      error: verified.details?.error || '',
      error_Message: verified.details?.error_Message || '',
      field9: verified.details?.field9 || '',
      PG_TYPE: verified.details?.PG_TYPE || '',
      bank_ref_num: verified.details?.bank_ref_num || '',
      mode: verified.details?.mode || '',
    };
  } else {
    const bookingResult = await pool.query(
      `SELECT id, total_amount, booking_reference, user_name, user_email, payment_txnid
       FROM service_bookings WHERE payment_txnid = $1`,
      [id]
    );
    const booking = bookingResult.rows[0];
    if (!booking) {
      return { ok: false, message: 'No payment intent or booking found for this txnid.', verified };
    }
    fields = {
      key: getPayUConfig().key,
      txnid: id,
      amount: Number(booking.total_amount).toFixed(2),
      productinfo: `MTBOSS service booking ${booking.booking_reference}`,
      firstname: String(booking.user_name || '').split(/\s+/)[0] || '',
      email: booking.user_email || '',
      status: verified.outcome === 'success' ? 'success' : verified.outcome === 'failed' ? 'failure' : 'pending',
      unmappedstatus: verified.unmappedstatus || verified.rawStatus,
      mihpayid: verified.mihpayid || '',
      udf1: String(booking.id),
      udf2: booking.booking_reference,
      udf3: '',
      udf4: '',
      udf5: '',
      error: verified.details?.error || '',
      error_Message: verified.details?.error_Message || '',
      field9: verified.details?.field9 || '',
      PG_TYPE: verified.details?.PG_TYPE || '',
      bank_ref_num: verified.details?.bank_ref_num || '',
      mode: verified.details?.mode || '',
    };
  }

  // Skip reverse-hash: verify_payment response is authoritative and has no callback hash
  return processVerifiedPayUPayment({
    fields,
    source,
    actor,
    skipHashCheck: true,
    requireVerify: false, // already verified above
  });
}

export async function listDuePayURechecks(limit = 25) {
  await ensurePayUIntentSchema();
  const result = await pool.query(
    `SELECT txnid, status, recheck_count, next_recheck_at, amount, purpose, entity_id
     FROM payu_payment_intents
     WHERE status IN ('PENDING', 'PENDING_VERIFICATION')
       AND next_recheck_at IS NOT NULL
       AND next_recheck_at <= NOW()
     ORDER BY next_recheck_at ASC
     LIMIT $1`,
    [limit]
  );
  return result.rows;
}

export async function bumpRecheckAfterAttempt(txnid) {
  await ensurePayUIntentSchema();
  const current = await pool.query(
    `SELECT recheck_count, status FROM payu_payment_intents WHERE txnid = $1`,
    [txnid]
  );
  const row = current.rows[0];
  if (!row || row.status === 'PAID' || row.status === 'FAILED') return;

  const nextCount = Number(row.recheck_count || 0) + 1;
  const nextAt = computeNextRecheckAt(nextCount);
  await pool.query(
    `UPDATE payu_payment_intents
     SET recheck_count = $2, next_recheck_at = $3, last_verified_at = NOW()
     WHERE txnid = $1`,
    [txnid, nextCount, nextAt]
  );
}

export { extractSafePayUFields, mapPayUUserMessage };
