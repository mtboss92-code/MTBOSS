import test from 'node:test';
import assert from 'node:assert/strict';
import { buildShopListCacheKey, buildShopListFilters } from '../src/lib/shop-catalogue.js';
import { validateShopCategoryPlacement } from '../src/lib/shop-category-placement.js';

test('parent plus Cement child requires the child within the parent', () => {
  const query = new URLSearchParams({
    parent_category_id: '11',
    parent: 'Building Materials',
    children: 'Cement',
  });
  const result = buildShopListFilters(query);

  assert.match(result.whereSql, /selected_category|parent_category/);
  assert.match(result.whereSql, /AND LOWER\(TRIM\(COALESCE\(m\.subcategory/);
  assert.doesNotMatch(result.whereSql, /m\.category\)\) = LOWER\(TRIM\(\$\d+\)\)\s+OR/);
  assert.deepEqual(result.params, [11, ['cement']]);
});

test('subcategory filtering is exact and never guesses from product name', () => {
  const result = buildShopListFilters(new URLSearchParams({ subcategory: 'Cement' }));
  assert.match(result.whereSql, /m\.subcategory/);
  assert.doesNotMatch(result.whereSql, /m\.name/);
  assert.deepEqual(result.params, ['Cement']);
});

test('Cement plus brand and price remain combined with AND constraints', () => {
  const result = buildShopListFilters(new URLSearchParams({
    category_id: '11',
    subcategory: 'Cement',
    brand: 'ACC',
    minPrice: '300',
    maxPrice: '600',
  }));
  assert.match(result.whereSql, /selected_category\.id/);
  assert.match(result.whereSql, /m\.subcategory/);
  assert.match(result.whereSql, /m\.brand/);
  assert.match(result.whereSql, />= \$\d+/);
  assert.match(result.whereSql, /<= \$\d+/);
  assert.equal((result.whereSql.match(/\n\s+AND /g) || []).length >= 4, true);
});

test('switching to PVC Pipes produces a distinct exact filter and cache key', () => {
  const cement = new URLSearchParams({ parent_category_id: '11', children: 'Cement' });
  const pvc = new URLSearchParams({ parent_category_id: '8', children: 'CPVC Pipes' });
  const cementFilter = buildShopListFilters(cement);
  const pvcFilter = buildShopListFilters(pvc);
  assert.notDeepEqual(cementFilter.params, pvcFilter.params);
  assert.notEqual(buildShopListCacheKey(cement), buildShopListCacheKey(pvc));
});

test('category id and every filter dimension are represented in the cache key', () => {
  const params = new URLSearchParams({
    category_id: '11', subcategory: 'Cement', brand: 'ACC', page: '2', limit: '24', sort: 'price-asc',
  });
  const key = buildShopListCacheKey(params);
  for (const expected of ['category_id=11', 'subcategory=cement', 'brand=acc', 'page=2', 'limit=24', 'sort=price-asc']) {
    assert.match(key, new RegExp(expected));
  }
});

test('product writes reject a subcategory outside its selected parent', async () => {
  const client = {
    query: async () => ({ rows: [{ id: 11, name: 'Building Materials', unit: 'bag', subcategories: ['Cement', 'Steel'] }] }),
  };
  const invalid = await validateShopCategoryPlacement(client, { category: 'Building Materials', subcategory: 'PVC Pipes' });
  assert.equal(invalid.ok, false);
  assert.match(invalid.error, /does not belong/);

  const valid = await validateShopCategoryPlacement(client, { category: 'building materials', subcategory: 'cement' });
  assert.deepEqual(valid, { ok: true, categoryId: 11, category: 'Building Materials', subcategory: 'Cement', unit: 'bag' });
});
