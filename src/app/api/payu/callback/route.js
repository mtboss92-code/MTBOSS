import { after, NextResponse } from 'next/server';
import {
  parsePayURequestBody,
  mapPayUUserMessage,
  logSafePayUResponse,
} from '@/lib/payu';
import {
  processVerifiedPayUPayment,
  runPayUPostPaymentJobs,
} from '@/lib/payu-fulfillment';
import { getPublicAppOrigin } from '@/lib/public-app-url';

export const maxDuration = 30;
export const runtime = 'nodejs';

function resultRedirect(req, status, reference, message, returnTo = '/userdashboard', receipt = null) {
  const url = new URL('/payment/payu', getPublicAppOrigin(req) || new URL(req.url).origin);
  url.searchParams.set('status', status);
  if (reference) url.searchParams.set('booking', reference);
  if (message) url.searchParams.set('message', message);
  url.searchParams.set('returnTo', returnTo);
  if (receipt?.service) url.searchParams.set('service', receipt.service);
  if (receipt?.amount !== undefined) url.searchParams.set('amount', String(receipt.amount));
  if (receipt?.paymentId) url.searchParams.set('paymentId', receipt.paymentId);
  return NextResponse.redirect(url, 303);
}

function withPaymentParams(path, status, message) {
  const url = new URL(path, 'https://MTBOSS.local');
  url.searchParams.set('payment', status);
  if (message) url.searchParams.set('message', message);
  return `${url.pathname}${url.search}`;
}

function shopOrderReturn(reference) {
  const params = new URLSearchParams({ role: 'user' });
  const primary = String(reference || '').split(',')[0].trim();
  if (primary) params.set('order', primary);
  return `/material-orders?${params.toString()}`;
}

function resolveReturnTo(intent, succeeded, resultMessage) {
  if (!intent) return '/userdashboard';
  if (intent.purpose === 'vendor_package') return '/vendor/dashboard?tab=packages';
  if (intent.purpose === 'vendor_registration') {
    return succeeded ? '/vendor/pending-approval' : '/vendor/signup';
  }
  if (intent.purpose === 'supplier_package') return '/supplier/dashboard?tab=packages';
  if (intent.purpose === 'supplier_registration') return '/supplier/pending-approval';
  if (intent.purpose === 'franchise_registration') {
    return withPaymentParams('/franchise', succeeded ? 'success' : 'failed', resultMessage);
  }
  return '/userdashboard';
}

export async function POST(req) {
  try {
    const fields = await parsePayURequestBody(req);
    logSafePayUResponse('browser_callback', fields);

    const result = await processVerifiedPayUPayment({
      fields,
      source: 'browser_callback',
      actor: 'payu_redirect',
      requireVerify: true,
    });

    if (result.backgroundJobs?.length) {
      after(async () => {
        await runPayUPostPaymentJobs(result.backgroundJobs);
      });
    }

    const intent = result.intent;
    const booking = result.booking;
    const userStatus = result.userStatus || 'failed';
    const isShopOrder = intent?.purpose === 'shop_order' || fields.udf3 === 'shop_order';
    const shopReturn = shopOrderReturn(fields.udf2 || result.paymentNotice?.orderReferences);

    if (userStatus === 'pending') {
      return resultRedirect(
        req,
        'pending',
        isShopOrder ? null : (booking?.booking_reference || intent?.txnid || fields.udf2 || fields.txnid),
        isShopOrder ? 'Payment confirmation is pending. Your order is not placed until the payment is verified.' : (result.message || mapPayUUserMessage({ status: 'pending' }, { reference: fields.txnid }).message),
        isShopOrder ? shopReturn : resolveReturnTo(intent, false, result.message),
      );
    }

    if (userStatus === 'success') {
      const successMessage = isShopOrder
        ? 'Payment received. Your order is confirmed.'
        : intent
        ? (
          intent.purpose.includes('package')
            ? 'Payment received. Package is pending admin approval.'
            : intent.purpose.includes('registration')
              ? 'Payment received. Your registration is pending admin approval.'
              : null
        )
        : null;
      const orderReference = isShopOrder
        ? (result.paymentNotice?.orderReferences || result.paymentNotice?.reference || fields.udf2 || null)
        : (intent?.purpose === 'booking_final' ? fields.udf2 : (booking?.booking_reference || null));
      const purchased = isShopOrder
        ? (result.paymentNotice?.itemSummary || result.paymentNotice?.service || fields.productinfo || null)
        : result.paymentNotice?.service;

      return resultRedirect(
        req,
        'success',
        orderReference,
        successMessage,
        isShopOrder ? shopReturn : resolveReturnTo(intent, true, successMessage),
        (result.paymentNotice || isShopOrder)
          ? {
            service: purchased,
            amount: result.paymentNotice?.amount ?? fields.amount,
            paymentId: String(fields.mihpayid || ''),
          }
          : null,
      );
    }

    const failureMessage = result.message
      || mapPayUUserMessage(result.safeFields || fields, {
        reference: booking?.booking_reference || fields.txnid,
      }).message;

    return resultRedirect(
      req,
      'failed',
      isShopOrder ? null : (booking?.booking_reference || fields.udf2 || fields.txnid),
      isShopOrder
        ? (String(fields.status || '').toLowerCase() === 'cancelled'
          ? 'Payment Cancelled. Your order has not been placed.'
          : 'Payment Failed. Your order has not been placed. Please try again or choose Cash on Delivery.')
        : failureMessage,
      isShopOrder ? shopReturn : resolveReturnTo(intent, false, failureMessage),
    );
  } catch (error) {
    console.error('PayU callback error:', error);
    try {
      return resultRedirect(req, 'failed', null, 'Unable to verify the payment response.');
    } catch {
      return NextResponse.json(
        { success: false, error: 'Unable to verify the payment response.' },
        { status: 500 }
      );
    }
  }
}
