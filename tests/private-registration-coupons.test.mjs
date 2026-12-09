import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCouponDiscount, normalizeCouponCode, generateCouponCode } from '../src/lib/private-registration-coupons.js';

test('calculates fixed discounts without exceeding the registration fee', () => {
  assert.deepEqual(calculateCouponDiscount({ discount_type:'fixed', discount_value:'120', minimum_amount:'0' }, 100), {
    originalAmount:100, discountAmount:100, finalAmount:0,
  });
});

test('calculates percentage discounts with a configured maximum', () => {
  assert.deepEqual(calculateCouponDiscount({ discount_type:'percentage', discount_value:'25', maximum_discount:'80', minimum_amount:'100' }, 500), {
    originalAmount:500, discountAmount:80, finalAmount:420,
  });
});

test('normalizes codes and generates unpredictable uppercase alphanumeric codes', () => {
  assert.equal(normalizeCouponCode('  ab 12 cd  '), 'AB12CD');
  const code=generateCouponCode();
  assert.match(code,/^[A-F0-9]{16}$/);
  assert.notEqual(code,generateCouponCode());
});

test('rejects a coupon when the minimum fee is not met or fee is zero', () => {
  assert.throws(()=>calculateCouponDiscount({discount_type:'fixed',discount_value:5,minimum_amount:100},99));
  assert.throws(()=>calculateCouponDiscount({discount_type:'fixed',discount_value:5,minimum_amount:0},0));
});
