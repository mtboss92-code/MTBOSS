function clean(value) {
  return String(value || '').trim();
}

export function categorySubcategoryNames(category) {
  const raw = Array.isArray(category?.subcategories) ? category.subcategories : [];
  return raw
    .map((entry) => clean(typeof entry === 'object' && entry !== null ? entry.name : entry))
    .filter(Boolean);
}

/** Validate and canonicalize the persisted text fields against shop_categories. */
export async function validateShopCategoryPlacement(client, { category, subcategory, allowUnassigned = false } = {}) {
  const requestedCategory = clean(category);
  const requestedSubcategory = clean(subcategory);
  if (!requestedCategory) {
    return allowUnassigned
      ? { ok: true, category: '', subcategory: '', unit: 'pcs', categoryId: null }
      : { ok: false, error: 'Category is required.' };
  }

  const result = await client.query(
    `SELECT id, name, unit, COALESCE(subcategories, '[]'::jsonb) AS subcategories
       FROM shop_categories
      WHERE LOWER(TRIM(name)) = LOWER(TRIM($1))
        AND is_active = TRUE
      LIMIT 1`,
    [requestedCategory],
  );
  const categoryRow = result.rows[0];
  if (!categoryRow) return { ok: false, error: 'Choose an active Shop Now category.' };

  const allowedSubcategories = categorySubcategoryNames(categoryRow);
  if (allowedSubcategories.length > 0 && !requestedSubcategory) {
    return { ok: false, error: `Subcategory is required for ${categoryRow.name}.` };
  }
  const canonicalSubcategory = requestedSubcategory
    ? allowedSubcategories.find((item) => item.toLowerCase() === requestedSubcategory.toLowerCase())
    : '';
  if (requestedSubcategory && !canonicalSubcategory) {
    return { ok: false, error: `Subcategory "${requestedSubcategory}" does not belong to ${categoryRow.name}.` };
  }

  return {
    ok: true,
    categoryId: categoryRow.id,
    category: categoryRow.name,
    subcategory: canonicalSubcategory || '',
    unit: categoryRow.unit || 'pcs',
  };
}
