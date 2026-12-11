const SPEC_KEYS = [
  'thickness', 'width', 'length', 'diameter', 'dimensions', 'size', 'pack_size',
  'quantity', 'unit', 'grade', 'material', 'color', 'finish', 'type', 'product_form',
];

export function normalizeVariantValue(value) {
  return String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export function formatVariantValue(value, unit = '') {
  const text = String(value ?? '').trim();
  const cleanUnit = String(unit ?? '').trim();
  if (!text) return null;
  if (!cleanUnit || text.toLowerCase().includes(cleanUnit.toLowerCase())) return text;
  return `${text} ${cleanUnit}`;
}

export function variantSpecifications(variant = {}) {
  const attributes = variant.attributes && typeof variant.attributes === 'object' ? variant.attributes : {};
  return {
    ...attributes,
    size: variant.size || attributes.size || '',
    color: variant.color || attributes.color || '',
    material: variant.material || attributes.material || '',
  };
}

export function getVariantLabel(variant = {}) {
  const specs = variantSpecifications(variant);
  const quantity = specs.quantity && specs.unit
    ? formatVariantValue(specs.quantity, specs.unit)
    : null;
  const values = [
    formatVariantValue(specs.thickness, specs.thickness_unit || 'mm'),
    specs.dimensions,
    specs.size,
    specs.pack_size || specs.packSize,
    quantity,
    specs.grade,
    specs.material,
    specs.color,
    specs.finish,
    specs.type,
    specs.product_form || specs.productForm,
  ].map((value) => String(value ?? '').trim()).filter(Boolean);
  return [...new Set(values.map((value) => value.toLowerCase()))]
    .map((normalized) => values.find((value) => value.toLowerCase() === normalized))
    .join(' · ') || String(variant.name || variant.variant_code || variant.sku || 'Option').trim();
}

export function getVariantCombinationKey(variant = {}) {
  const specs = variantSpecifications(variant);
  const aliases = { pack_size: 'packSize', product_form: 'productForm' };
  return SPEC_KEYS.map((key) => normalizeVariantValue(specs[key] ?? specs[aliases[key]])).join('|');
}

export function normalizeVariantInput(variant = {}, index = 0, fallback = {}) {
  const price = Number(variant.price ?? variant.selling_price);
  const mrp = Number(variant.mrp ?? price);
  const quantity = Number(variant.quantity ?? variant.stock_quantity ?? 0);
  const attributes = variant.attributes && typeof variant.attributes === 'object' && !Array.isArray(variant.attributes)
    ? variant.attributes
    : {};
  const normalized = {
    id: Number.isInteger(Number(variant.id)) && Number(variant.id) > 0 ? Number(variant.id) : null,
    variant_code: String(variant.variant_code || '').trim().slice(0, 50),
    name: String(variant.name || '').trim().slice(0, 255),
    sku: String(variant.sku || '').trim().slice(0, 100),
    barcode: String(variant.barcode || '').trim().slice(0, 100),
    mpn: String(variant.mpn || '').trim().slice(0, 100),
    size: String(variant.size || '').trim().slice(0, 100),
    color: String(variant.color || '').trim().slice(0, 100),
    material: String(variant.material || '').trim().slice(0, 100),
    attributes,
    image_url: String(variant.image_url || '').trim().slice(0, 1000),
    mrp,
    price,
    quantity,
    weight: variant.weight === '' || variant.weight == null ? null : Number(variant.weight),
    is_active: variant.is_active !== false,
    is_default: variant.is_default === true,
    sort_order: Number.isInteger(Number(variant.sort_order)) ? Number(variant.sort_order) : index,
  };
  normalized.name = normalized.name || getVariantLabel(normalized) || `${fallback.name || 'Variant'} ${index + 1}`;
  normalized.is_default = normalized.is_active && normalized.is_default;
  normalized.combination_key = getVariantCombinationKey(normalized);
  return normalized;
}

export function validateVariantInputs(input = [], fallback = {}) {
  const variants = input.map((variant, index) => normalizeVariantInput(variant, index, fallback));
  if (!variants.length) return { variants: [] };
  if (!variants.some((variant) => variant.is_active)) return { error: 'At least one active variant is required' };
  if (variants.filter((variant) => variant.is_default && variant.is_active).length > 1) return { error: 'Only one active default variant is allowed' };
  const skus = new Set();
  const combinations = new Set();
  for (const variant of variants) {
    if (!variant.sku) return { error: 'Every variant needs a unique SKU' };
    const sku = normalizeVariantValue(variant.sku);
    if (skus.has(sku)) return { error: `Duplicate variant SKU: ${variant.sku}` };
    skus.add(sku);
    if (!(variant.price > 0)) return { error: `Variant ${variant.sku} needs a positive selling price` };
    if (!Number.isFinite(variant.mrp) || variant.mrp < variant.price) return { error: `Variant ${variant.sku} MRP cannot be below selling price` };
    if (!Number.isInteger(variant.quantity) || variant.quantity < 0) return { error: `Variant ${variant.sku} stock cannot be negative` };
    if (variants.length > 1 && !variant.combination_key.replaceAll('|', '')) return { error: `Variant ${variant.sku} needs a distinguishing specification` };
    if (combinations.has(variant.combination_key)) return { error: `Duplicate variant specification combination for ${variant.sku}` };
    combinations.add(variant.combination_key);
  }
  if (!variants.some((variant) => variant.is_default)) {
    const preferred = [...variants]
      .filter((variant) => variant.is_active)
      .sort((a, b) => Number(b.quantity > 0) - Number(a.quantity > 0) || a.sort_order - b.sort_order || a.price - b.price)[0];
    if (preferred) preferred.is_default = true;
  }
  return { variants };
}

export function mapPublicVariant(row = {}, baseImage = '') {
  const quantity = Number(row.quantity ?? 0);
  return {
    id: row.id,
    product_id: row.product_id,
    variant_code: row.variant_code || null,
    name: row.name || '',
    sku: row.sku || null,
    size: row.size || '',
    color: row.color || '',
    material: row.material || '',
    attributes: row.attributes || {},
    image_url: row.image_url || baseImage || '',
    mrp: row.mrp == null ? null : Number(row.mrp),
    price: Number(row.price) || 0,
    quantity,
    stock_status: quantity > 0 && row.stock_status !== 'out_of_stock' ? (row.stock_status || 'in_stock') : 'out_of_stock',
    is_default: row.is_default === true,
    sort_order: Number(row.sort_order) || 0,
    label: getVariantLabel(row),
    specifications: variantSpecifications(row),
  };
}

export function getCartLineKey(product = {}) {
  const productId = product.product_id || String(product.id || '').replace(/^supplier-/, '');
  return `${productId}::${product.variant_id || 'base'}`;
}

export function applyVariantToProduct(product = {}, variant = {}) {
  const specs = variant.specifications || variantSpecifications(variant);
  return {
    ...product,
    product_id: product.product_id || String(product.id || '').replace(/^supplier-/, ''),
    variant_id: variant.id,
    variant_title: variant.label || getVariantLabel(variant),
    selected_specifications: specs,
    sku: variant.sku || product.sku,
    price: Number(variant.price) || 0,
    mrp: variant.mrp == null ? null : Number(variant.mrp),
    compare_at_price: variant.mrp == null ? null : Number(variant.mrp),
    quantity: Number(variant.quantity) || 0,
    stock_status: variant.stock_status || (Number(variant.quantity) > 0 ? 'in_stock' : 'out_of_stock'),
    image: variant.image_url || product.image,
    image_url: variant.image_url || product.image_url,
  };
}
