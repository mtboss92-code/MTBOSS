import { containsPattern, listText, ListQueryError, queryList, readListQuery } from './list-query.js';

export async function listSellerProducts(db, searchParams, authorizedSql, scopeParams, { hasStatus = false } = {}) {
  const query = readListQuery(searchParams, { sorts: { created_at: 'created_at', name: 'name', price: 'price', quantity: 'quantity', category: 'category' } });
  const filters = [];
  const values = [];
  const bind = (value) => { values.push(value); return `$${scopeParams.length + values.length}`; };
  if (query.search) {
    const token = bind(containsPattern(query.search));
    filters.push(`(name ILIKE ${token} OR category ILIKE ${token} OR brand ILIKE ${token} OR id::text ILIKE ${token})`);
  }
  for (const field of ['category', 'subcategory', 'brand']) {
    const value = listText(searchParams.get(field), field);
    if (value && value !== 'all') filters.push(`LOWER(${field}) = LOWER(${bind(value)})`);
  }
  const tier = listText(searchParams.get('tier'), 'tier', 30);
  if (tier === 'none') filters.push("NULLIF(TRIM(quality_tier), '') IS NULL");
  else if (tier && !['all', 'any'].includes(tier)) filters.push(`quality_tier = ${bind(tier)}`);
  const approval = listText(searchParams.get('approval_status'), 'approval_status', 30);
  if (approval === 'hidden' || approval === 'live') filters.push(`is_available = ${approval === 'live' ? 'TRUE' : 'FALSE'}`);
  else if (approval === 'assigned_admin') filters.push('is_admin_assigned = TRUE');
  else if (['approved', 'pending', 'rejected'].includes(approval)) {
    filters.push(`COALESCE(specifications->'__approval__'->>'status', CASE ${hasStatus ? "WHEN status = 'rejected' THEN 'rejected' WHEN status = 'pending_approval' THEN 'pending'" : ''} WHEN vendor_id IS NOT NULL THEN 'pending' ELSE 'approved' END) = ${bind(approval)}`);
  } else if (approval && approval !== 'all') throw new ListQueryError('Invalid approval status');
  return queryList(db, { from: `(${authorizedSql}) AS authorized_products`, select: '*', scopeParams, filterParams: values, filters, query });
}
