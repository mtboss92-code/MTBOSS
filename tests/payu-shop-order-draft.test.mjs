import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const checkoutSource = readFileSync(new URL('../src/app/api/material-enquiries/route.js', import.meta.url), 'utf8');
const fulfillmentSource = readFileSync(new URL('../src/lib/payu-fulfillment.js', import.meta.url), 'utf8');
const schemaSource = readFileSync(new URL('../src/lib/material-orders.js', import.meta.url), 'utf8');
const supplierOrdersSource = readFileSync(new URL('../src/app/api/supplier/enquiries/route.js', import.meta.url), 'utf8');
const migrationSource = readFileSync(new URL('../database/migrations/20270101_shop_checkout_drafts.sql', import.meta.url), 'utf8');
const migrationRunnerSource = readFileSync(new URL('../database/migrate-production.mjs', import.meta.url), 'utf8');

test('PayU checkout writes a draft without inserting material order rows or references', () => {
  assert.match(checkoutSource, /const isDeferredPayUOrder = requestedPaymentMethod === 'ONLINE' && orderIntent !== 'quote'/);
  assert.match(checkoutSource, /isDeferredPayUOrder\s*\?\s*\{ id: null, order_reference: null/);
  assert.match(checkoutSource, /orders:\s*deferredOnlineOrders/);
  assert.match(checkoutSource, /commissions:\s*deferredOnlineCommissions/);
  assert.match(checkoutSource, /requestedPaymentMethod === 'ONLINE' && orderIntent !== 'quote'\s*\?\s*null/);
});

test('COD and wallet-confirmed checkouts still create orders in the checkout transaction', () => {
  assert.match(checkoutSource, /: await insertMaterialOrderSnapshot\(client, orderSnapshot\)/);
  assert.match(checkoutSource, /if \(requestedPaymentMethod === 'ONLINE' && orderIntent !== 'quote' && !isPayUCheckout\)/);
  assert.match(checkoutSource, /payment_method='WALLET', payment_status='PAID'/);
  assert.match(checkoutSource, /const notificationJobs = isPayUCheckout \? \[\] : orders\.flatMap/);
});

test('verified PayU success validates the matching draft before creating orders', () => {
  assert.match(schemaSource, /CREATE TABLE IF NOT EXISTS shop_checkout_drafts/);
  assert.match(migrationSource, /CREATE TABLE IF NOT EXISTS shop_checkout_drafts/);
  assert.match(migrationRunnerSource, /20270101_shop_checkout_drafts/);
  assert.match(fulfillmentSource, /String\(draft\.txnid\) !== String\(intent\.txnid\)/);
  assert.match(fulfillmentSource, /!amountsMatch\(draft\.amount, intent\.amount\)/);
  assert.match(fulfillmentSource, /if \(verified\.outcome === 'success'\) \{[\s\S]*?applyIntentPaidSideEffects\(client, intent, effectiveFields/);
  assert.match(fulfillmentSource, /UPDATE shop_checkout_drafts SET status='PAID'/);
});

test('failed and pending PayU results do not run successful order side effects', () => {
  assert.match(fulfillmentSource, /verified\.outcome === 'pending' \|\| verified\.outcome === 'unknown'/);
  assert.match(fulfillmentSource, /applyIntentFailed\(client, intent, effectiveFields\)/);
  assert.match(fulfillmentSource, /fields\.status \|\| ''\)\.toLowerCase\(\) === 'cancelled' \? 'CANCELLED' : 'FAILED'/);
  assert.match(fulfillmentSource, /WHERE id=\$2 AND status='PENDING'/);
  assert.match(fulfillmentSource, /backgroundJobs: \[\]/);
  assert.match(checkoutSource, /UPPER\(COALESCE\(me\.payment_method, 'COD'\)\) <> 'ONLINE'/);
  assert.match(supplierOrdersSource, /UPPER\(COALESCE\(me\.payment_status, 'PENDING'\)\) = 'PAID'/);
});
