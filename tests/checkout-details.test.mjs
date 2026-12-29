import test from 'node:test';
import assert from 'node:assert/strict';
import { checkoutDetailsError } from '../src/lib/checkout-details.mjs';
const complete = { formData: { name: 'Customer', phone: '9876543210', address: 'House 10, Main Road', billing_gstin: '', email: '' }, selectedCity: 'Moradabad', deliveryState: 'Uttar Pradesh', newAddressPincode: '244001' };
test('verified mobile checkout can proceed without email or GSTIN', () => {
  assert.equal(checkoutDetailsError(complete), '');
});
test('missing saved customer or delivery details must be completed before payment', () => {
  for (const [field, value] of [['name', ''], ['phone', ''], ['address', '']]) {
    assert.ok(checkoutDetailsError({ ...complete, formData: { ...complete.formData, [field]: value } }));
  }
  for (const field of ['selectedCity', 'deliveryState', 'newAddressPincode']) {
    assert.ok(checkoutDetailsError({ ...complete, [field]: '' }));
  }
});
test('OTP completion does not bypass GSTIN validation', () => {
  assert.match(checkoutDetailsError({ ...complete, formData: { ...complete.formData, billing_gstin: 'INVALID' } }), /GSTIN/);
});

test('Next validates only the current step, allowing later fields to remain empty', async () => {
  const { checkoutStepError } = await import('../src/lib/checkout-details.mjs');
  const incomplete = { ...complete, formData: { name: '', phone: '', address: '', billing_gstin: '' }, deliveryState: '', newAddressPincode: '' };
  assert.equal(checkoutStepError(1, incomplete), '');
  assert.ok(checkoutStepError(2, incomplete));
  assert.equal(checkoutStepError(2, { ...incomplete, formData: complete.formData }), '');
  assert.ok(checkoutStepError(3, incomplete));
  assert.equal(checkoutStepError(3, complete), '');
});

test('optional contact email rejects malformed input before moving forward', async () => {
  const { checkoutStepError } = await import('../src/lib/checkout-details.mjs');
  assert.match(checkoutStepError(2, { ...complete, formData: { ...complete.formData, email: 'wrong' } }), /email/);
});
