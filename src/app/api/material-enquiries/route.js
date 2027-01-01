import { after, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { GSTIN_ERROR, normalizeGstin, isValidOptionalGstin } from '@/lib/gstin.mjs';
import { cleanText, normalizePhone, validateContactFields } from '@/lib/validation';
import { createInitializationGuard } from '@/lib/api-utils';
import { resolveManagedCity } from '@/lib/cities';
import { requireRole } from '@/lib/auth';
import { BLOCKED_ACCOUNT_MESSAGE, requireActiveUser } from '@/lib/user-moderation';
import { addMaterialOrderEvent, ensureMaterialOrderSchema } from '@/lib/material-orders';
import { notifyAdminSubmission, deliverMaterialOrderReceipt } from '@/lib/customer-communications';
import { calculateShipping, getShippingSettings } from '@/lib/shipping';
import { calculateCoupon, couponIsCurrentlyActive, productHasOffer } from '@/lib/coupon-calculations';
import { evaluateCartPromotions } from '@/lib/promotion-calculations';
import { getShopVendorCommissionPercent, recordShopVendorCommission, resolveCommissionRate, ensureVendorForSupplier, ensureShopVendorCommissionsSchema } from '@/lib/shop-commissions';
import { snapshotOrderCashback, ensureCashbackSchema } from '@/lib/cashback/service';
import { computeRedeemLimit, reserveWalletRedeem } from '@/lib/wallet/redeem';
import { createPayURequest } from '@/lib/payu';
import { createPayUIntent, getPayUCallbackUrl, newPayUTxnId } from '@/lib/payu-intents';
import { recordStockMovement } from '@/lib/stock-movements';
import { getVariantLabel, variantSpecifications } from '@/lib/shop-variants';

async function runOptionalCheckoutStep(client, label, operation, fallback = null) {
  // Catching a PostgreSQL query error is not enough: the surrounding
  // transaction remains aborted until it is rolled back. A savepoint lets an
  // optional checkout feature fail without breaking order/payment creation.
  await client.query('SAVEPOINT checkout_optional_step');
  try {
    const result = await operation();
    await client.query('RELEASE SAVEPOINT checkout_optional_step');
    return result;
  } catch (error) {
    await client.query('ROLLBACK TO SAVEPOINT checkout_optional_step');
    await client.query('RELEASE SAVEPOINT checkout_optional_step');
    console.warn(`[material-enquiries] ${label}:`, error.message);
    return fallback;
  }
}

async function insertMaterialOrderSnapshot(client, snapshot) {
  const columns = Object.keys(snapshot).filter((key) => /^[a-z_][a-z0-9_]*$/i.test(key));
  const result = await client.query(
    `INSERT INTO material_enquiries (${columns.map((key) => `\"${key}\"`).join(', ')})
     VALUES (${columns.map((_, index) => `$${index + 1}`).join(', ')})
     RETURNING id, order_reference, order_intent, status, created_at, wallet_used, wallet_redeem_status, billing_gstin`,
    columns.map((key) => snapshot[key])
  );
  return result.rows[0];
}

async function deductOrderInventory(client, snapshot, { userId, userName, reference }) {
  if (!snapshot.product_id || !['buy', 'cart'].includes(snapshot.order_intent)) return;
  await runOptionalCheckoutStep(client, 'Inventory deduction skipped', async () => {
    const quantity = Math.max(1, Math.round(Number.parseFloat(String(snapshot.quantity_text || '')) || 1));
    if (snapshot.variant_id) {
      const stock = await client.query('SELECT quantity FROM product_variants WHERE id=$1 FOR UPDATE', [snapshot.variant_id]);
      if (!stock.rows[0]) return;
      const before = Number(stock.rows[0].quantity);
      const after = Math.max(0, before - quantity);
      await client.query(
        'UPDATE product_variants SET quantity=$1, stock_status=$2, updated_at=NOW() WHERE id=$3',
        [after, after <= 0 ? 'out_of_stock' : after <= 5 ? 'low_stock' : 'in_stock', snapshot.variant_id]
      );
      await recordStockMovement({
        clientOrPool: client,
        productId: snapshot.product_id,
        variantId: snapshot.variant_id,
        changeType: 'order_deduction',
        quantityChange: -quantity,
        quantityBefore: before,
        quantityAfter: after,
        reason: `Order #${reference} placed`,
        userId: userId || null,
        userRole: 'customer',
        userName,
      });
      return;
    }

    const stock = await client.query(
      'SELECT id, quantity, low_stock_threshold FROM supplier_materials WHERE id=$1 FOR UPDATE',
      [snapshot.product_id]
    );
    if (!stock.rows[0]) return;
    const before = Number(stock.rows[0].quantity) || 0;
    const after = Math.max(0, before - quantity);
    const threshold = Number(stock.rows[0].low_stock_threshold) || 10;
    await client.query(
      'UPDATE supplier_materials SET quantity=$1, stock_status=$2, updated_at=NOW() WHERE id=$3',
      [after, after <= 0 ? 'out_of_stock' : after <= threshold ? 'low_stock' : 'in_stock', snapshot.product_id]
    );
    await recordStockMovement({
      clientOrPool: client,
      productId: snapshot.product_id,
      variantId: null,
      changeType: 'order_deduction',
      quantityChange: -quantity,
      quantityBefore: before,
      quantityAfter: after,
      reason: `Order #${reference} placed`,
      userId: userId || null,
      userRole: 'customer',
      userName,
    });
  });
}

const ensureTable = createInitializationGuard(async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS material_enquiries (
      id                      SERIAL PRIMARY KEY,
      user_name               VARCHAR(255) NOT NULL,
      user_phone              VARCHAR(20)  NOT NULL,
      user_email              VARCHAR(255),
      order_intent            VARCHAR(20),
      category_name           VARCHAR(255) NOT NULL,
      category_emoji          TEXT         DEFAULT '',
      material_type           VARCHAR(255),
      product_id              INTEGER,
      indicative_unit_price   NUMERIC(10,2),
      subcategory_name        VARCHAR(255),

      brand_company           VARCHAR(255),
      quantity_text           VARCHAR(255),
      order_unit              VARCHAR(100),
      delivery_date           DATE,
      delivery_address        TEXT,
      latitude                DECIMAL(10,8),
      longitude               DECIMAL(11,8),
      message                 TEXT,
      status                  VARCHAR(50)  DEFAULT 'open',
      accepted_by_supplier_id INTEGER,
      accepted_at             TIMESTAMP,
      fulfilled_at            TIMESTAMP,
      amount_received         NUMERIC(10,2),
      admin_commission        NUMERIC(10,2),
      supplier_notes          TEXT,
      created_at              TIMESTAMP    DEFAULT NOW(),
      updated_at              TIMESTAMP    DEFAULT NOW()
    )
  `);
  // Safe column migrations — run every time, all idempotent
  const migrations = [
    `ALTER TABLE material_enquiries ALTER COLUMN category_emoji TYPE TEXT USING category_emoji::TEXT`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS material_type    VARCHAR(255)`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS subcategory_name VARCHAR(255)`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS brand_company    VARCHAR(255)`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS order_unit       VARCHAR(100)`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS delivery_date    DATE`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS selected_city    VARCHAR(100)`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS product_id       INTEGER`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS indicative_unit_price NUMERIC(10,2)`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS order_intent VARCHAR(20)`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS shipping_cost NUMERIC(12,2) DEFAULT 0`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS shipping_breakdown JSONB DEFAULT '[]'::jsonb`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS product_total NUMERIC(12,2) DEFAULT 0`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS grand_total NUMERIC(12,2) DEFAULT 0`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS coupon_code VARCHAR(60)`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS coupon_discount NUMERIC(12,2) DEFAULT 0`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS cashback_amount NUMERIC(12,2) DEFAULT 0.00`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS cashback_breakdown JSONB DEFAULT '{}'::jsonb`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS cashback_status VARCHAR(30) DEFAULT 'NONE'`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS wallet_used NUMERIC(12,2) NOT NULL DEFAULT 0.00`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS wallet_redeem_status VARCHAR(30) NOT NULL DEFAULT 'NONE'`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS payment_method VARCHAR(50) DEFAULT 'COD'`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS payment_status VARCHAR(50) DEFAULT 'PENDING'`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS payment_gateway VARCHAR(50)`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS payment_gateway_id VARCHAR(255)`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS payment_completed_at TIMESTAMP`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS is_free_tier_order BOOLEAN DEFAULT FALSE`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS free_tier_vendor_id INTEGER`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS supplier_id INTEGER`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS variant_id INTEGER REFERENCES product_variants(id) ON DELETE SET NULL`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS variant_label TEXT`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS variant_sku VARCHAR(100)`,
    `ALTER TABLE material_enquiries ADD COLUMN IF NOT EXISTS variant_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb`,
    `CREATE INDEX IF NOT EXISTS idx_me_status_created ON material_enquiries (status, created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_me_created_at ON material_enquiries (created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_me_user_id ON material_enquiries (user_id)`,
  ];
  for (const sql of migrations) {
    try { await pool.query(sql); } catch { /* already correct type or column exists */ }
  }
});

function couponAppliesToProduct(coupon, product) {
  if (!coupon || productHasOffer(product)) return false;
  const categories = Array.isArray(coupon.applicable_categories) ? coupon.applicable_categories : [];
  return !categories.length || categories.some((category) => (
    String(category).trim().toLowerCase() === String(product.category || '').trim().toLowerCase()
  ));
}

// ── POST — submit enquiry from ShopNow page ───────────────────────────────────
export async function POST(req) {
  try {
    await ensureTable();
    await ensureMaterialOrderSchema();
    await ensureCashbackSchema();
    const { user, blocked } = await requireActiveUser(req);
    if (blocked) {
      return NextResponse.json({ success: false, error: BLOCKED_ACCOUNT_MESSAGE }, { status: 403 });
    }
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Please login as a customer to place and track this order' },
        { status: 401 }
      );
    }

    const body = await req.json();
    if (!isValidOptionalGstin(body.billing_gstin)) {
      return NextResponse.json({ success: false, error: GSTIN_ERROR }, { status: 400 });
    }
    const billingGstin = normalizeGstin(body.billing_gstin) || null;
    const {
      user_name, user_phone, user_email,
      category_name, category_emoji,
      material_type, subcategory_name, brand_company,
      quantity_text, order_unit, delivery_date,
      delivery_address, latitude, longitude,
      message, selected_city,
      use_wallet, wallet_amount, payment_method,
    } = body;
    const requestedPaymentMethod = cleanText(payment_method)?.toUpperCase() === 'ONLINE' ? 'ONLINE' : 'COD';
    const isCart = Array.isArray(body.items);
    const couponId = Number(body.coupon_id);
    const useWallet = Boolean(use_wallet);
    const requestedWalletAmount = wallet_amount !== undefined && wallet_amount !== null && wallet_amount !== ''
      ? Math.max(0, Number(wallet_amount))
      : null;
    const orderIntent = cleanText(body.order_intent)?.toLowerCase() || (isCart ? 'cart' : 'quote');
    if (!['quote', 'buy', 'cart'].includes(orderIntent)) {
      return NextResponse.json({ success: false, error: 'Invalid shop order type' }, { status: 400 });
    }
    if (isCart && (body.items.length === 0 || body.items.length > 20)) {
      return NextResponse.json({ success: false, error: 'Cart must contain 1 to 20 materials' }, { status: 400 });
    }
    const orderItems = isCart ? body.items : [{
      product_id: body.product_id, variant_id: body.variant_id, sku: body.sku,
      category_name, category_emoji, material_type, subcategory_name,
      brand_company, quantity_text, order_unit,
    }];
    const validShopId = (value) => Number.isInteger(Number(value)) && Number(value) > 0 && Number(value) <= 2147483647;
    if (orderItems.some((item) => item?.product_id && !validShopId(item.product_id))) {
      return NextResponse.json({ success: false, error: 'Invalid product reference. Please re-add the product from Shop Now.' }, { status: 400 });
    }
    const cleanName = cleanText(user_name);
    const cleanEmail = user_email ? cleanText(user_email).toLowerCase() : null;
    const cleanPhone = normalizePhone(user_phone);

    if (!cleanName || !cleanPhone || orderItems.some((item) => !cleanText(item?.category_name))) {
      return NextResponse.json(
        { success: false, error: 'Name, phone, and category are required' },
        { status: 400 }
      );
    }
    const contactError = validateContactFields({
      name: cleanName,
      email: cleanEmail || undefined,
      phone: cleanPhone,
      emailRequired: false,
    });
    if (contactError) return NextResponse.json({ success: false, error: contactError }, { status: 400 });
    const canonicalCity = await resolveManagedCity(selected_city);
    if (!canonicalCity) {
      return NextResponse.json({ success: false, error: 'Select an active delivery city' }, { status: 400 });
    }
    let deliveryAddress = cleanText(delivery_address);
    if (orderIntent !== 'quote') {
      if (deliveryAddress.length < 5) {
        return NextResponse.json({ success: false, error: 'Enter the full delivery address.' }, { status: 400 });
      }
      // Older clients send a complete address in a single field.
      if (body.delivery_state !== undefined || body.delivery_pincode !== undefined) {
        const state = cleanText(body.delivery_state);
        const pin = cleanText(body.delivery_pincode);
        if (!state || state.length > 100 || !/^[1-9]\d{5}$/.test(pin)) {
          return NextResponse.json({ success: false, error: 'Enter the delivery state and a six-digit PIN code.' }, { status: 400 });
        }
        deliveryAddress = `${deliveryAddress}, ${canonicalCity}, ${state} - ${pin}`;
      }
    }
    const hasLat = latitude !== undefined && latitude !== null && latitude !== '';
    const hasLng = longitude !== undefined && longitude !== null && longitude !== '';
    let lat = null;
    let lng = null;
    if (hasLat || hasLng) {
      const parsedLat = Number(latitude);
      const parsedLng = Number(longitude);
      if (!Number.isFinite(parsedLat) || !Number.isFinite(parsedLng) || parsedLat < -90 || parsedLat > 90 || parsedLng < -180 || parsedLng > 180) {
        return NextResponse.json({ success: false, error: 'Please provide valid coordinates or leave them blank' }, { status: 400 });
      }
      lat = parsedLat;
      lng = parsedLng;
    }
    if (isCart && orderItems.some((item) => {
      const quantity = Number(item.quantity);
      return !cleanText(item.material_type) || !Number.isInteger(quantity) || quantity < 1 || quantity > 10000;
    })) {
      return NextResponse.json({ success: false, error: 'Each cart item needs a material and valid quantity' }, { status: 400 });
    }
    if (!isCart) {
      const quantity = Number.parseFloat(String(quantity_text || ''));
      if (!cleanText(material_type) || !Number.isFinite(quantity) || quantity <= 0 || quantity > 100000000) {
        return NextResponse.json({ success: false, error: 'Select a material and enter a valid quantity' }, { status: 400 });
      }
      if (orderIntent === 'buy' && (!Number.isInteger(quantity) || quantity > 10000)) {
        return NextResponse.json({ success: false, error: 'Buy Now quantity must be a whole number between 1 and 10000' }, { status: 400 });
      }
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('UPDATE users SET delivery_city = $1 WHERE id = $2', [canonicalCity, user.id]);
      let validatedCoupon = null;
      let couponDiscount = 0;
      if (isCart && Number.isInteger(couponId) && couponId > 0) {
        const couponResult = await client.query('SELECT * FROM shop_coupons WHERE id=$1', [couponId]);
        const coupon = couponResult.rows[0];
        if (!coupon || !couponIsCurrentlyActive(coupon)) {
          const failure = new Error('The selected coupon is no longer active.'); failure.status = 409; throw failure;
        }
        const couponProductIds = orderItems.map((item) => Number(item.product_id)).filter((id) => Number.isInteger(id) && id > 0);
        const couponProducts = couponProductIds.length ? await client.query(`SELECT id, price, compare_at_price, category, bulk_pricing FROM supplier_materials WHERE id=ANY($1::int[]) AND is_available=TRUE AND (vendor_id IS NULL OR COALESCE(specifications->'__approval__'->>'status', 'approved') = 'approved')`, [couponProductIds]) : { rows: [] };
        const productsById = new Map(couponProducts.rows.map((product) => [product.id, product]));
        const serverCart = orderItems.map((item) => ({ product: productsById.get(Number(item.product_id)), quantity: Number(item.quantity) })).filter((item) => item.product);
        const calculation = calculateCoupon(serverCart, coupon);
        if (!calculation.eligible) {
          const failure = new Error(`Add ₹${calculation.gap.toLocaleString('en-IN')} more of regular-price items to use this coupon.`); failure.status = 409; throw failure;
        }
        validatedCoupon = coupon;
        couponDiscount = calculation.discount;
      }
      // Calculate shipping from server-side prices and vendor/source cities. The first
      const productIds = orderItems.map((item) => Number(item.product_id)).filter((id) => Number.isInteger(id) && id > 0);
      let calculatedShipping = { breakdown: [], totalShipping: 0 };
      if (productIds.length) {
        const shippingProducts = await client.query(`SELECT m.id, m.name, m.category, m.unit, m.price, m.bulk_pricing,
          COALESCE(NULLIF(TRIM(v.city), ''), NULLIF(TRIM(s.city), ''), CASE WHEN jsonb_array_length(COALESCE(m.available_cities, '[]'::jsonb))=1 THEN m.available_cities->>0 END) AS source_city
          FROM supplier_materials m LEFT JOIN vendors v ON v.id=m.vendor_id LEFT JOIN suppliers s ON s.id=m.supplier_id
          WHERE m.id=ANY($1::int[]) AND m.is_available=TRUE
            AND (m.vendor_id IS NULL OR COALESCE(m.specifications->'__approval__'->>'status', 'approved') = 'approved')`, [productIds]);
        const quantities = new Map(orderItems.map((item) => [Number(item.product_id), isCart ? Number(item.quantity) : Number.parseInt(String(quantity_text || ''), 10)]));
        const preparedItems = shippingProducts.rows.map((row) => {
          const quantity = quantities.get(row.id) || 1;
          const tier = (Array.isArray(row.bulk_pricing) ? row.bulk_pricing : []).filter((entry) => quantity >= Number(entry.min_quantity)).sort((a, b) => Number(b.min_quantity) - Number(a.min_quantity))[0];
          return {
            product_id: row.id,
            name: row.name,
            category: row.category,
            unit: row.unit,
            price: tier ? Number(tier.price) : Number(row.price) || 0,
            quantity,
            source_city: row.source_city || canonicalCity,
          };
        });
        const shippingSettings = await getShippingSettings();
        calculatedShipping = calculateShipping({ items: preparedItems, customerCity: canonicalCity, settings: shippingSettings });
      }
      // Evaluate automatic promotions (e.g. 50k+ = 5% off)
      let validatedPromotion = null;
      let promoDiscount = 0;
      if (productIds.length) {
        const activePromos = await runOptionalCheckoutStep(
          client,
          'Could not load active promotions',
          () => client.query("SELECT * FROM shop_promotions WHERE is_active=TRUE"),
          { rows: [] }
        );
        if (activePromos.rows.length) {
          const promoProducts = await client.query(`SELECT id, price, compare_at_price, category, bulk_pricing FROM supplier_materials WHERE id=ANY($1::int[]) AND is_available=TRUE`, [productIds]);
          const prodMap = new Map(promoProducts.rows.map((p) => [p.id, p]));
          const serverCart = orderItems.map((item) => ({ product: prodMap.get(Number(item.product_id)), quantity: isCart ? Number(item.quantity) : Number.parseInt(String(quantity_text || ''), 10) })).filter((item) => item.product);
          const evalRes = evaluateCartPromotions(serverCart, activePromos.rows);
          if (evalRes.bestDiscount) {
            validatedPromotion = evalRes.bestDiscount.promotion;
            promoDiscount = evalRes.bestDiscount.calc.discount;
          }
        }
      }

      const chargedCategories = new Set();
      const chargedShippingGroups = new Set();
      let appliedMinimumAdjustment = false;
      let remainingCouponDiscount = couponDiscount + promoDiscount;
      const orders = [];
      const deferredOnlineOrders = [];
      const deferredOnlineCommissions = [];
      const shopVendorCommissionPercent = await getShopVendorCommissionPercent();
      for (const item of orderItems) {
        let indicativeUnitPrice = null;
        let productTotal = 0;
        let sourceCity = '';
        let product = null;
        let selectedVariant = null;
        let isFreeTierSupplier = false;
        if (!item.product_id) {
          const coverage = await client.query(`SELECT 1 WHERE EXISTS (
            SELECT 1 FROM suppliers s WHERE LOWER(TRIM(s.city))=LOWER(TRIM($1))
              AND s.status='approved' AND s.is_active=TRUE
              AND EXISTS (SELECT 1 FROM unnest(s.product_categories) cat WHERE LOWER(cat)=LOWER($2))
          ) OR EXISTS (
            SELECT 1 FROM supplier_materials m WHERE m.supplier_id=0 AND m.is_available=TRUE AND m.quantity>0
              AND (m.vendor_id IS NULL OR COALESCE(m.specifications->'__approval__'->>'status', 'approved') = 'approved')
              AND LOWER(TRIM(m.category))=LOWER(TRIM($2))
              AND EXISTS (SELECT 1 FROM jsonb_array_elements_text(COALESCE(m.available_cities, '[]'::jsonb)) city WHERE LOWER(TRIM(city))=LOWER(TRIM($1)))
          )`, [canonicalCity, cleanText(item.category_name)]);
          if (!coverage.rows.length) {
            const failure = new Error(`${item.category_name} is not available for delivery in ${canonicalCity}.`);
            failure.status = 409;
            throw failure;
          }
        }
        if (item.product_id) {
          const requestedQuantity = isCart ? Number(item.quantity) : Number.parseInt(String(quantity_text || ''), 10);
          const productResult = await client.query(
            `SELECT m.name, m.variant_id AS catalog_variant, m.category, m.unit, m.quantity, m.price, m.compare_at_price, m.bulk_pricing, m.is_available,
                    m.supplier_id, m.vendor_id, m.specifications,
                    s.shop_name AS supplier_shop_name, s.phone AS supplier_phone, s.email AS supplier_email,
                    s.package_id AS supplier_package_id, s.package_price AS supplier_package_price, s.package_status AS supplier_package_status,
                    COALESCE(NULLIF(TRIM(v.city), ''), NULLIF(TRIM(s.city), ''), CASE WHEN jsonb_array_length(COALESCE(m.available_cities, '[]'::jsonb))=1 THEN m.available_cities->>0 END) AS source_city,
                    CASE
                      WHEN jsonb_array_length(COALESCE(m.available_cities, '[]'::jsonb)) > 0 THEN m.available_cities
                      WHEN m.supplier_id <> 0 AND s.city IS NOT NULL THEN jsonb_build_array(s.city)
                      ELSE '[]'::jsonb
                    END AS available_cities,
                    CASE WHEN m.supplier_id = 0 THEN TRUE
                         ELSE COALESCE(s.status = 'approved' AND s.is_active = TRUE, FALSE)
                    END AS supplier_available
             FROM supplier_materials m
             LEFT JOIN suppliers s ON s.id = m.supplier_id
             LEFT JOIN vendors v ON v.id = m.vendor_id
             WHERE m.id=$1
             FOR UPDATE OF m`,
            [item.product_id]
          );
          product = productResult.rows[0];
          const activeVariantCount = await client.query(
            `SELECT COUNT(*)::int AS count FROM product_variants
              WHERE product_id=$1 AND is_active=TRUE AND archived_at IS NULL`,
            [item.product_id],
          );
          // Older carts may include a catalog code even for a simple product.
          const catalogOnly = Number(activeVariantCount.rows[0]?.count) === 0 &&
            String(item.variant_id) === String(product?.catalog_variant);
          if (item.variant_id && !catalogOnly) {
            if (!validShopId(item.variant_id)) {
              const failure = new Error('Please reselect the product option in Shop Now.');
              failure.status = 400;
              throw failure;
            }
            const variantResult = await client.query(
              `SELECT id, product_id, variant_code, name, sku, size, color, material, attributes,
                      image_url, mrp, price, quantity, stock_status, is_default, sort_order
                 FROM product_variants
                WHERE id=$1 AND product_id=$2 AND is_active=TRUE AND archived_at IS NULL
                FOR UPDATE`,
              [Number(item.variant_id), item.product_id],
            );
            selectedVariant = variantResult.rows[0] || null;
            if (!selectedVariant) {
              const failure = new Error('Invalid or unavailable product variant. Refresh Shop Now and try again.');
              failure.status = 400;
              throw failure;
            }
          } else if (Number(activeVariantCount.rows[0]?.count) > 0 && orderIntent !== 'quote') {
            const failure = new Error(`Select an option for ${product?.name || 'this product'} before ordering.`);
            failure.status = 400;
            throw failure;
          }
          isFreeTierSupplier = Boolean(product?.supplier_id > 0 && (
            Number(product?.supplier_package_price || 0) <= 0 ||
            product?.supplier_package_id === 'pkg_free_1m'
          ));
          const approvalStatus = (product?.vendor_id != null && product.specifications?.__approval__?.status)
            ? product.specifications.__approval__.status
            : 'approved';
          if (product?.vendor_id != null && approvalStatus !== 'approved') {
            const failure = new Error(`This product (${product.name}) is pending admin approval and cannot be ordered.`);
            failure.status = 409;
            throw failure;
          }
          if (!product || !product.is_available || !product.supplier_available
            || (product.category && product.category.trim().toLowerCase() !== cleanText(item.category_name)?.trim().toLowerCase())) {
            const failure = new Error('A product in your order has changed or is unavailable. Refresh Shop Now and try again.');
            failure.status = 409;
            throw failure;
          }
          if (!(product.available_cities || []).some((city) => city.trim().toLowerCase() === canonicalCity.trim().toLowerCase())) {
            const failure = new Error(`${product.name} is not available for delivery in ${canonicalCity}.`);
            failure.status = 409;
            throw failure;
          }
          const availableStock = selectedVariant ? Number(selectedVariant.quantity) : Number(product.quantity);
          if (orderIntent !== 'quote' && Number.isInteger(requestedQuantity) && requestedQuantity > availableStock) {
            const failure = new Error(`${product.name}${selectedVariant ? ` (${getVariantLabel(selectedVariant)})` : ''} has only ${availableStock} ${product.unit || 'units'} available. Update your cart quantity.`);
            failure.status = 409;
            throw failure;
          }
          if (selectedVariant) {
            indicativeUnitPrice = Number(selectedVariant.price);
          } else if (product.price != null) {
            const tier = (Array.isArray(product.bulk_pricing) ? product.bulk_pricing : [])
              .filter((entry) => Number.isInteger(requestedQuantity) && requestedQuantity >= Number(entry.min_quantity))
              .sort((a, b) => Number(b.min_quantity) - Number(a.min_quantity))[0];
            indicativeUnitPrice = tier ? Number(tier.price) : Number(product.price);
          }
          productTotal = Math.max(0, Number(indicativeUnitPrice) || 0) * requestedQuantity;
          sourceCity = product.source_city || '';
        }
        // Online checkout rows are transactional calculation scaffolding only;
        // no customer order reference is allocated until verified PayU success.
        const orderReference = requestedPaymentMethod === 'ONLINE' && orderIntent !== 'quote'
          ? null
          : `MO-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
        const itemQuantity = isCart ? `${item.quantity} ${cleanText(item.order_unit) || 'pcs'}` : quantity_text;
        let shippingRow = null;
        let shippingCost = 0;

        if (item.product_id) {
          const itemCat = String(item.category_name || product?.category || '').trim().toLowerCase();
          const catBreakdown = calculatedShipping.breakdown.find(
            (b) => b.category && String(b.category).trim().toLowerCase() === itemCat
          );

          if (catBreakdown) {
            if (!chargedCategories.has(itemCat)) {
              chargedCategories.add(itemCat);
              shippingRow = catBreakdown;
              shippingCost = Number(catBreakdown.shippingCost) || 0;
            } else {
              shippingRow = { ...catBreakdown, shippingCost: 0, label: `Included with ${catBreakdown.category} delivery` };
              shippingCost = 0;
            }
          } else {
            // Fallback source city breakdown
            const scKey = String(sourceCity || '').trim().toLowerCase();
            const cityBreakdown = calculatedShipping.breakdown.find(
              (b) => !b.category && String(b.vendorCity || '').trim().toLowerCase() === scKey
            );
            if (cityBreakdown) {
              if (!chargedShippingGroups.has(scKey)) {
                chargedShippingGroups.add(scKey);
                shippingRow = cityBreakdown;
                shippingCost = Number(cityBreakdown.shippingCost) || 0;
              } else {
                shippingRow = { ...cityBreakdown, shippingCost: 0, label: `Included with ${sourceCity} delivery` };
                shippingCost = 0;
              }
            } else if (calculatedShipping.free) {
              shippingRow = calculatedShipping.breakdown[0] || { label: 'Free shipping', shippingCost: 0 };
              shippingCost = 0;
            }
          }

          // If there was a Minimum Adjustment row in breakdown, apply it to the first item that had shipping
          const minAdjRow = calculatedShipping.breakdown.find((b) => b.category === 'Minimum Adjustment');
          if (minAdjRow && !appliedMinimumAdjustment && (shippingCost > 0 || shippingRow)) {
            shippingCost += Number(minAdjRow.shippingCost) || 0;
            appliedMinimumAdjustment = true;
            if (shippingRow) {
              shippingRow = {
                ...shippingRow,
                shippingCost,
                label: `${shippingRow.label} (+ Minimum adjustment ₹${Number(minAdjRow.shippingCost).toLocaleString('en-IN')})`,
              };
            }
          }
        }

        if (orderIntent !== 'quote' && calculatedShipping.totalShipping === null) {
          const failure = new Error('Shipping is not configured for this delivery route.');
          failure.status = 409;
          throw failure;
        }
        const isEligibleForDiscount = couponAppliesToProduct(validatedCoupon, product) || Boolean(validatedPromotion);
        const appliedCouponDiscount = isEligibleForDiscount
          ? Math.min(productTotal, remainingCouponDiscount)
          : 0;
        remainingCouponDiscount -= appliedCouponDiscount;
        const couponCode = appliedCouponDiscount > 0
          ? (validatedCoupon?.code || validatedPromotion?.name || 'PROMOTION')
          : null;
        const itemBaseGrandTotal = Math.max(0, productTotal - appliedCouponDiscount) + (Number(shippingCost) || 0);

        // Wallet redemption calculation
        let itemWalletUsed = 0;
        let itemWalletStatus = 'NONE';
        if (useWallet && orderIntent !== 'quote' && itemBaseGrandTotal > 0) {
          const limitRes = await computeRedeemLimit(user.id, itemBaseGrandTotal, appliedCouponDiscount > 0);
          let targetRedeem = limitRes.maxAllowed;
          if (requestedWalletAmount !== null && requestedWalletAmount !== undefined) {
            targetRedeem = Math.min(requestedWalletAmount, limitRes.maxAllowed);
          }
          if (targetRedeem > 0) {
            itemWalletUsed = Math.min(targetRedeem, itemBaseGrandTotal);
            itemWalletUsed = Math.round(itemWalletUsed * 100) / 100;
          }
        }

        const grandTotal = Math.max(0, itemBaseGrandTotal - itemWalletUsed);
        const itemPaymentMethod = orderIntent === 'quote' ? 'QUOTE' : (grandTotal === 0 ? 'WALLET' : requestedPaymentMethod);
        const itemPaymentStatus = orderIntent === 'quote' ? 'NOT_APPLICABLE' : (grandTotal === 0 ? 'PAID' : 'PENDING');
        const isDeferredPayUOrder = requestedPaymentMethod === 'ONLINE' && orderIntent !== 'quote';
        const orderSnapshot = {
          user_id: user.id,
          order_reference: orderReference,
          order_intent: orderIntent,
          user_name: cleanName,
          user_phone: cleanPhone,
          user_email: cleanEmail || user.email || null,
          category_name: cleanText(item.category_name),
          category_emoji: item.category_emoji || '',
          product_id: item.product_id || null,
          variant_id: selectedVariant?.id || null,
          variant_label: selectedVariant ? getVariantLabel(selectedVariant) : null,
          variant_sku: selectedVariant?.sku || null,
          variant_snapshot: selectedVariant ? { id: selectedVariant.id, sku: selectedVariant.sku, label: getVariantLabel(selectedVariant), specifications: variantSpecifications(selectedVariant), unit_price: indicativeUnitPrice, mrp: selectedVariant.mrp, image: selectedVariant.image_url || null } : {},
          indicative_unit_price: indicativeUnitPrice,
          material_type: cleanText(item.material_type) || null,
          subcategory_name: cleanText(item.subcategory_name) || null,
          brand_company: cleanText(item.brand_company) || null,
          quantity_text: itemQuantity || null,
          order_unit: cleanText(item.order_unit) || null,
          delivery_date: delivery_date || null,
          delivery_address: deliveryAddress || null,
          latitude: lat,
          longitude: lng,
          message: message || null,
          selected_city: canonicalCity,
          product_total: productTotal,
          shipping_cost: shippingCost ?? 0,
          grand_total: grandTotal,
          shipping_breakdown: shippingRow ? [shippingRow] : [],
          coupon_code: couponCode,
          coupon_discount: appliedCouponDiscount,
          wallet_used: itemWalletUsed,
          wallet_redeem_status: itemWalletStatus,
          billing_gstin: billingGstin,
          payment_method: itemPaymentMethod,
          payment_status: itemPaymentStatus,
          is_free_tier_order: Boolean(isFreeTierSupplier),
          free_tier_vendor_id: isFreeTierSupplier ? (product?.supplier_id || null) : null,
          supplier_id: product?.supplier_id ? Number(product.supplier_id) : null,
        };
        const result = {
          rows: [isDeferredPayUOrder
            ? { id: null, order_reference: null, order_intent: orderIntent, status: 'open', created_at: null, wallet_used: itemWalletUsed, wallet_redeem_status: itemWalletStatus, billing_gstin: billingGstin }
            : await insertMaterialOrderSnapshot(client, orderSnapshot)],
        };
        if (!isDeferredPayUOrder) {
          await client.query(
            `UPDATE material_enquiries SET payment_method = $1, payment_status = $2 WHERE id = $3`,
            [itemPaymentMethod, itemPaymentStatus, result.rows[0].id]
          );
        }
        const orderId = result.rows[0].id;

        // Perform transactional wallet debit & FIFO lot reservation
        if (!isDeferredPayUOrder && itemWalletUsed > 0) {
          const reserveResult = await reserveWalletRedeem({
            client,
            orderId,
            userId: user.id,
            amount: itemWalletUsed,
            payableAmount: itemBaseGrandTotal,
            hasCoupon: appliedCouponDiscount > 0,
          });
          if (reserveResult.success) {
            itemWalletStatus = reserveResult.status; // 'RESERVED'
            await client.query(
              `UPDATE material_enquiries SET wallet_redeem_status = $1 WHERE id = $2`,
              [itemWalletStatus, orderId]
            );
          }
        }

        if (!isDeferredPayUOrder) await addMaterialOrderEvent(client, {
          orderId: result.rows[0].id,
          status: 'open',
          title: orderIntent === 'quote' ? 'Quote requested' : 'Order placed',
          note: orderIntent === 'quote'
            ? 'Your Get Quote request has been received.'
            : (itemWalletUsed > 0
                ? `Order placed. Paid ₹${itemWalletUsed.toLocaleString('en-IN')} from wallet balance.`
                : 'Your material order has been received.'),
          actorRole: 'user',
          actorId: user.id,
          actorName: cleanName,
        });

        // Deduct inventory and record stock movement on order placement
        if (!isDeferredPayUOrder && item.product_id && ['buy', 'cart'].includes(orderIntent)) {
          await runOptionalCheckoutStep(client, 'Inventory deduction skipped', async () => {
            const orderQty = Math.max(1, Math.round(Number(item.quantity) || Number.parseFloat(String(quantity_text || '')) || 1));
            if (selectedVariant) {
              const currentStock = Number(selectedVariant.quantity) || 0;
              const newStock = Math.max(0, currentStock - orderQty);
              const newStatus = newStock <= 0 ? 'out_of_stock' : (newStock <= 5 ? 'low_stock' : 'in_stock');
              await client.query(
                `UPDATE product_variants
                 SET quantity = $1, stock_status = $2, updated_at = NOW()
                 WHERE id = $3`,
                [newStock, newStatus, selectedVariant.id]
              );
              await recordStockMovement({
                clientOrPool: client,
                productId: item.product_id,
                variantId: selectedVariant.id,
                changeType: 'order_deduction',
                quantityChange: -orderQty,
                quantityBefore: currentStock,
                quantityAfter: newStock,
                reason: `Order #${result.rows[0].order_reference || result.rows[0].id} placed`,
                userId: user.id || null,
                userRole: 'customer',
                userName: cleanName,
              });
            } else {
              const prodRow = await client.query(
                `SELECT id, quantity, low_stock_threshold FROM supplier_materials WHERE id = $1 FOR UPDATE`,
                [item.product_id]
              );
              if (prodRow.rows.length) {
                const currentStock = Number(prodRow.rows[0].quantity) || 0;
                const newStock = Math.max(0, currentStock - orderQty);
                const threshold = Number(prodRow.rows[0].low_stock_threshold) || 10;
                const newStatus = newStock <= 0 ? 'out_of_stock' : (newStock <= threshold ? 'low_stock' : 'in_stock');
                await client.query('UPDATE supplier_materials SET quantity=$1, stock_status=$2, updated_at=NOW() WHERE id=$3', [newStock, newStatus, item.product_id]);
                await recordStockMovement({
                  clientOrPool: client, productId: item.product_id, variantId: null,
                  changeType: 'order_deduction', quantityChange: -orderQty,
                  quantityBefore: currentStock, quantityAfter: newStock,
                  reason: `Order #${result.rows[0].order_reference || result.rows[0].id} placed`,
                  userId: user.id || null, userRole: 'customer', userName: cleanName,
                });
              }
            }
          });
        }

        // Step 3: Check product source - apply fee calculation on vendor- and supplier-sourced products (skip Admin direct products)
        let vendorId = product?.vendor_id ? Number(product.vendor_id) : null;
        const supplierId = product?.supplier_id ? Number(product.supplier_id) : null;

        // Admin can attach an existing catalog product to a vendor without
        // duplicating the product. Use a requested attached vendor when valid;
        // otherwise use the first attached vendor as the fulfilment/commission
        // vendor for this order.
        if (!vendorId && item.product_id) {
          vendorId = await runOptionalCheckoutStep(client, 'Could not resolve attached product vendor', async () => {
            const requestedVendorId = Number(item.vendor_id || item.vendorId) || null;
            const assignedVendor = await client.query(
              `SELECT vendor_id FROM shop_product_vendors
               WHERE product_id = $1
                 AND ($2::integer IS NULL OR vendor_id = $2)
               ORDER BY vendor_id ASC LIMIT 1`,
              [Number(item.product_id), requestedVendorId]
            );
            return assignedVendor.rows[0] ? Number(assignedVendor.rows[0].vendor_id) : null;
          }, null);
        }

        // If vendorId is null but supplierId > 0 (supplier added the product), resolve matching vendor
        if (!vendorId && supplierId && supplierId > 0) {
          vendorId = await runOptionalCheckoutStep(client, 'Could not auto-link vendor for supplier in order', async () => {
            const linkedVendorId = await ensureVendorForSupplier(supplierId, { client });
            if (linkedVendorId && item.product_id) {
              await client.query(
                'UPDATE supplier_materials SET vendor_id = $1 WHERE id = $2 AND (vendor_id IS NULL OR vendor_id = 0)',
                [linkedVendorId, item.product_id]
              );
            }
            return linkedVendorId;
          }, null);
        }

        if (vendorId && vendorId > 0) {
          const vendorExists = await client.query('SELECT 1 FROM vendors WHERE id = $1', [vendorId]);
          if (vendorExists.rows.length > 0) {
            const lineOrderAmount = Number(productTotal) > 0 ? Number(productTotal) : (Number(grandTotal) || 0);
            const { rate: resolvedRate, rateSource: resolvedSource } = await resolveCommissionRate(
              {
                id: item.product_id ? Number(item.product_id) : (product?.id ? Number(product.id) : null),
                category: item.category_name || product?.category || null,
              },
              { client }
            );
            if (isDeferredPayUOrder) {
              deferredOnlineCommissions.push({
                order_index: deferredOnlineOrders.length,
                vendor_id: vendorId,
                product_id: item.product_id ? Number(item.product_id) : (product?.id ? Number(product.id) : null),
                order_amount: lineOrderAmount,
                commission_percent_applied: resolvedRate,
                commission_amount: Math.round((lineOrderAmount * (resolvedRate / 100)) * 100) / 100,
                status: 'pending',
                rate_source: resolvedSource || 'default',
              });
            } else {
              await recordShopVendorCommission({
                orderId: result.rows[0].id,
                vendorId,
                productId: item.product_id ? Number(item.product_id) : (product?.id ? Number(product.id) : null),
                productCategory: item.category_name || product?.category || null,
                orderAmount: lineOrderAmount,
                commissionPercent: resolvedRate,
                rateSource: resolvedSource,
                status: 'pending',
                client,
              });
            }
          }
        }

        // Cashback snapshot at placement time (accounting for wallet_used)
        const catRes = await client.query('SELECT id FROM shop_categories WHERE LOWER(TRIM(name)) = LOWER(TRIM($1))', [cleanText(item.category_name)]);
        const categoryId = catRes.rows[0]?.id || null;
        const lineItem = [{
          product_id: item.product_id || null,
          category_id: categoryId,
          category_name: item.category_name,
          price: indicativeUnitPrice || 0,
          quantity: isCart ? Number(item.quantity) : (Number.parseFloat(String(quantity_text || '')) || 1),
          total: productTotal,
        }];

        const cashbackSnap = isDeferredPayUOrder
          ? { cashbackAmount: 0, cashbackStatus: 'NONE' }
          : await snapshotOrderCashback({
            orderId: result.rows[0].id,
            userId: user.id,
            items: lineItem,
            subtotal: productTotal,
            couponDiscount: appliedCouponDiscount,
            hasCoupon: appliedCouponDiscount > 0,
            walletUsed: itemWalletUsed,
            client,
          });

        if (isDeferredPayUOrder) deferredOnlineOrders.push(orderSnapshot);

        orders.push({
          ...result.rows[0],
          product_id: item.product_id || null,
          indicative_unit_price: indicativeUnitPrice,
          product_total: productTotal,
          shipping_cost: Number(shippingCost) || 0,
          coupon_discount: appliedCouponDiscount,
          grand_total: grandTotal,
          wallet_used: itemWalletUsed,
          wallet_redeem_status: itemWalletStatus,
          category_name: item.category_name,
          material_type: item.material_type,
          quantity_text: itemQuantity,
          order_unit: item.order_unit,
          cashback_amount: cashbackSnap.cashbackAmount,
          cashback_status: cashbackSnap.cashbackStatus,
          payment_method: itemPaymentMethod,
          payment_status: itemPaymentStatus,
          is_free_tier_order: Boolean(isFreeTierSupplier),
          free_tier_vendor_id: isFreeTierSupplier ? (product?.supplier_id || null) : null,
          supplier_shop_name: product?.supplier_shop_name || null,
          supplier_phone: product?.supplier_phone || null,
          supplier_email: product?.supplier_email || null,
        });
      }
      const totalPayable = orders.reduce((sum, o) => sum + Number(o.grand_total || 0), 0);
      const isPayUCheckout = orderIntent !== 'quote' && requestedPaymentMethod === 'ONLINE' && totalPayable > 0;
      if (requestedPaymentMethod === 'ONLINE' && orderIntent !== 'quote' && !isPayUCheckout) {
        // A fully wallet-covered checkout has no PayU transaction; finalize it
        // as a wallet-paid order within this checkout transaction.
        await ensureShopVendorCommissionsSchema();
        for (let orderIndex = 0; orderIndex < deferredOnlineOrders.length; orderIndex += 1) {
          const snapshot = deferredOnlineOrders[orderIndex];
          const orderReference = `MO-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
          snapshot.order_reference = orderReference;
          snapshot.payment_method = 'WALLET';
          snapshot.payment_status = 'PENDING';
          const saved = await insertMaterialOrderSnapshot(client, snapshot);
          let walletStatus = snapshot.wallet_redeem_status;
          if (Number(snapshot.wallet_used) > 0) {
            const redemption = await reserveWalletRedeem({
              client,
              orderId: saved.id,
              userId: user.id,
              amount: Number(snapshot.wallet_used),
              payableAmount: Number(snapshot.product_total) - Number(snapshot.coupon_discount || 0) + Number(snapshot.shipping_cost || 0),
              hasCoupon: Number(snapshot.coupon_discount || 0) > 0,
            });
            if (redemption.success) walletStatus = redemption.status;
          }
          await client.query(
            `UPDATE material_enquiries
             SET payment_method='WALLET', payment_status='PAID', wallet_redeem_status=$1
             WHERE id=$2`,
            [walletStatus, saved.id]
          );
          await addMaterialOrderEvent(client, {
            orderId: saved.id,
            status: 'open',
            title: 'Order placed',
            note: `Order paid from wallet balance (₹${Number(snapshot.wallet_used || 0).toLocaleString('en-IN')}).`,
            actorRole: 'user',
            actorId: user.id,
            actorName: cleanName,
          });
          await deductOrderInventory(client, snapshot, { userId: user.id, userName: cleanName, reference: orderReference });
          for (const commission of deferredOnlineCommissions.filter((entry) => entry.order_index === orderIndex)) {
            await client.query(
              `INSERT INTO shop_vendor_commissions
                 (order_id, vendor_id, product_id, order_amount, commission_percent_applied, commission_amount, status, rate_source)
               VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
              [saved.id, commission.vendor_id, commission.product_id, commission.order_amount, commission.commission_percent_applied, commission.commission_amount, commission.status, commission.rate_source]
            );
          }
          const category = await client.query('SELECT id FROM shop_categories WHERE LOWER(TRIM(name))=LOWER(TRIM($1))', [snapshot.category_name]);
          const cashback = await snapshotOrderCashback({
            orderId: saved.id,
            userId: user.id,
            items: [{ product_id: snapshot.product_id, category_id: category.rows[0]?.id || null, category_name: snapshot.category_name, price: snapshot.indicative_unit_price || 0, quantity: Number.parseFloat(String(snapshot.quantity_text || '')) || 1, total: snapshot.product_total }],
            subtotal: snapshot.product_total,
            couponDiscount: snapshot.coupon_discount,
            hasCoupon: Number(snapshot.coupon_discount || 0) > 0,
            walletUsed: snapshot.wallet_used,
            client,
          });
          Object.assign(orders[orderIndex], saved, {
            order_reference: orderReference,
            wallet_redeem_status: walletStatus,
            cashback_amount: cashback.cashbackAmount,
            cashback_status: cashback.cashbackStatus,
            payment_method: 'WALLET',
            payment_status: 'PAID',
          });
        }
      }
      let payuPayment = null;
      if (isPayUCheckout) {
        try {
          const txnid = newPayUTxnId('MTSHOP');
          const callbackUrl = getPayUCallbackUrl(req);
          const draftResult = await client.query(
            `INSERT INTO shop_checkout_drafts (user_id, txnid, amount, payload)
             VALUES ($1, $2, $3, $4::jsonb) RETURNING id`,
            [user.id, txnid, totalPayable, JSON.stringify({
              orders: deferredOnlineOrders,
              commissions: deferredOnlineCommissions,
              checkout: { user_id: user.id, delivery_date, delivery_address: deliveryAddress },
            })]
          );
          const draftId = draftResult.rows[0].id;

          await createPayUIntent({
            txnid,
            purpose: 'shop_order',
            entityId: draftId,
            packageId: null,
            amount: totalPayable,
            client,
          });

          payuPayment = createPayURequest({
            txnid,
            amount: totalPayable,
            productinfo: orders.length === 1
              ? `${orders[0].material_type || 'Material Order'}`.slice(0, 80)
              : `MTBOSS Material Order (${orders.length} items)`.slice(0, 80),
            firstname: cleanName.split(' ')[0] || 'Customer',
            email: cleanEmail || user.email || 'customer@mtboss.in',
            phone: cleanPhone,
            surl: callbackUrl,
            furl: callbackUrl,
            udf1: String(draftId),
            udf2: '',
            udf3: 'shop_order',
            udf4: '',
            udf5: '',
          });
        } catch (payuErr) {
          console.error('[material-enquiries] Failed to initiate PayU payment:', payuErr);
          throw new Error(`Unable to initialize online payment: ${payuErr.message}`);
        }
      }
      await client.query('COMMIT');
      if (globalThis.__shopProductCache) globalThis.__shopProductCache.clear();
      const totals = orders.reduce((summary, order) => ({
        productTotal: summary.productTotal + Number(order.product_total || 0),
        couponDiscount: summary.couponDiscount + Number(order.coupon_discount || 0),
        shippingCost: summary.shippingCost + Number(order.shipping_cost || 0),
        walletUsed: summary.walletUsed + Number(order.wallet_used || 0),
        grandTotal: summary.grandTotal + Number(order.grand_total || 0),
      }), { productTotal: 0, couponDiscount: 0, shippingCost: 0, walletUsed: 0, grandTotal: 0 });
      const targetEmail = cleanEmail || (user.email?.endsWith('@otp.mtboss.local') ? null : user.email);
      const orderRefs = orders.map((order) => order.order_reference).filter(Boolean);
      console.info('[material-enquiries] POST committed', { cart: Boolean(isCart), lineCount: orders.length, refs: orderRefs });

      // Respond immediately so mobile clients are not blocked by SMTP/admin notifications.
      const notificationJobs = isPayUCheckout ? [] : orders.flatMap((order) => [
        notifyAdminSubmission({
          type: order.is_free_tier_order ? '⚠️ Free Vendor Product Order' : 'material order',
          name: cleanName,
          phone: cleanPhone,
          email: targetEmail,
          reference: order.order_reference,
          details: {
            Category: order.category_name,
            Material: order.material_type,
            Quantity: order.quantity_text,
            Unit: order.order_unit,
            City: canonicalCity,
            ...(order.is_free_tier_order ? {
              'Vendor Tier': '🟡 1 Month Free Trial (Unpaid)',
              'Vendor Shop': order.supplier_shop_name || 'N/A',
              'Vendor Phone': order.supplier_phone || 'N/A',
              'VENDOR NOTICE': 'Contact vendor to purchase Paid Subscription before payout!',
            } : {})
          }
        }),
        deliverMaterialOrderReceipt({
          email: targetEmail,
          customerName: cleanName,
          phone: cleanPhone,
          category: order.category_name,
          material: order.material_type,
          quantity: order.quantity_text,
          unit: order.order_unit,
          city: canonicalCity,
          orderReference: order.order_reference,
          deliveryAddress,
          amount: order.grand_total,
          paymentMethod: order.payment_method === 'ONLINE' ? 'Online Payment (PayU)' : (order.payment_method === 'WALLET' ? 'Wallet' : 'Cash on Delivery'),
          deliveryDate: delivery_date,
        }),
      ]);
      after(async () => {
        const results = await Promise.allSettled(notificationJobs);
        const rejected = results.filter((item) => item.status === 'rejected').length;
        if (rejected > 0) {
          console.warn('[material-enquiries] post-commit notifications partial failure', { rejected, total: results.length, refs: orderRefs });
        }
      });

      return NextResponse.json({ success: true, data: isCart ? { orders, totals } : { ...orders[0], totals }, payment: payuPayment }, { status: 201 });

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('POST material-enquiries error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: err.status || 500 });
  }
}

// ── GET — admin can view all enquiries ────────────────────────────────────────
export async function GET(req) {
  try {
    await ensureTable();
    await ensureMaterialOrderSchema();
    const admin = requireRole(req, 'admin');
    if (!admin) {
      return NextResponse.json({ success: false, error: 'Admin access required' }, { status: 403 });
    }
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '25', 10) || 25));
    const offset = (page - 1) * limit;
    const status = String(searchParams.get('status') || '').trim();
    const vals = [];
    const where = ["(UPPER(COALESCE(me.payment_method, 'COD')) <> 'ONLINE' OR UPPER(COALESCE(me.payment_status, 'PENDING')) = 'PAID')"];
    if (status && status !== 'all') {
      vals.push(status);
      where.push(`me.status = $${vals.length}`);
    }
    const whereSql = `WHERE ${where.join(' AND ')}`;
    const countRes = await pool.query(
      `SELECT COUNT(*)::INT AS total FROM material_enquiries me ${whereSql}`,
      vals
    );
    const total = countRes.rows[0]?.total || 0;
    vals.push(limit, offset);
    const result = await pool.query(
      `SELECT me.id, me.order_reference, me.user_id, me.user_name, me.user_phone, me.user_email,
              me.category_name, me.subcategory_name, me.material_type, me.quantity_text,
              me.order_unit, me.selected_city, me.status, me.grand_total, me.product_total,
              me.created_at, me.accepted_by_supplier_id, s.shop_name AS accepted_by_shop
       FROM material_enquiries me
       LEFT JOIN suppliers s ON s.id = me.accepted_by_supplier_id
       ${whereSql}
       ORDER BY me.created_at DESC
       LIMIT $${vals.length - 1} OFFSET $${vals.length}`,
      vals
    );
    return NextResponse.json({
      success: true,
      data: result.rows,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
    });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
