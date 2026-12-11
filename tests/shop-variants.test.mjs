import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyVariantToProduct,
  getCartLineKey,
  getVariantLabel,
  validateVariantInputs,
} from '../src/lib/shop-variants.js';
import { buildShopListFilters } from '../src/lib/shop-catalogue.js';

const variants = [
  { sku: 'SS-05', price: 1250, mrp: 1400, quantity: 20, attributes: { thickness: '0.5 mm', dimensions: '8 × 4 ft', grade: '304' }, is_active: true },
  { sku: 'SS-08', price: 1650, mrp: 1850, quantity: 8, attributes: { thickness: '0.8 mm', dimensions: '8 × 4 ft', grade: '304' }, is_active: true },
];

test('variant labels omit empty values and duplicate units', () => {
  const label = getVariantLabel({ attributes: { thickness: '0.5 mm', dimensions: '8 × 4 ft', grade: '304', color: '' } });
  assert.equal(label, '0.5 mm · 8 × 4 ft · 304');
  assert.doesNotMatch(label, /null|undefined|mm mm/i);
});

test('variant validation selects one predictable default', () => {
  const result = validateVariantInputs(variants, { name: 'Stainless Steel Sheet' });
  assert.equal(result.error, undefined);
  assert.equal(result.variants.length, 2);
  assert.equal(result.variants.filter((variant) => variant.is_default).length, 1);
  assert.equal(result.variants[0].is_default, true);
});

test('duplicate SKU and duplicate specification combinations are rejected', () => {
  assert.match(validateVariantInputs([variants[0], { ...variants[1], sku: 'ss-05' }]).error, /Duplicate variant SKU/);
  assert.match(validateVariantInputs([variants[0], { ...variants[0], sku: 'SS-OTHER' }]).error, /Duplicate variant specification/);
});

test('cart identity separates two variants of the same product', () => {
  const base = { id: 'supplier-10', product_id: 10, name: 'Sheet' };
  const first = applyVariantToProduct(base, { id: 101, sku: 'A', price: 10, quantity: 2, attributes: { size: 'S' } });
  const second = applyVariantToProduct(base, { id: 102, sku: 'B', price: 20, quantity: 3, attributes: { size: 'L' } });
  assert.notEqual(getCartLineKey(first), getCartLineKey(second));
  assert.equal(first.price, 10);
  assert.equal(first.variant_id, 101);
});

test('all active variant filters are evaluated inside one EXISTS', () => {
  const result = buildShopListFilters(new URLSearchParams({
    subcategory: 'Sheet', thickness: '0.5 mm', grade: '304', minPrice: '1000', maxPrice: '1500',
  }));
  assert.match(result.whereSql, /m\.subcategory/);
  assert.match(result.whereSql, /EXISTS \(\s*SELECT 1 FROM product_variants pv[\s\S]*pv\.attributes[\s\S]*pv\.price >=[\s\S]*pv\.price <=/);
  assert.doesNotMatch(result.whereSql, /Cement OR/i);
});

test('no active variant is rejected before publishing', () => {
  const result = validateVariantInputs([{ ...variants[0], is_active: false }]);
  assert.match(result.error, /At least one active variant/);
});
