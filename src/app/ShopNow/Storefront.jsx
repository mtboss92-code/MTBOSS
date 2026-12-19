"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, CreditCard, Grid3X3,
  Hammer, Minus, Mountain, Package, PaintBucket, Percent, Plus,
  ShieldCheck, Truck, Wrench, X, Sparkles,
} from "lucide-react";
import "./shop.css";
import ShopCategoryNav from "./ShopCategoryNav";
import {
  CATEGORY_NAV_TREE,
  getMainCategories,
  getSubcategoriesForParent,
  productMatchesCategoryAndSub,
  resolveParentAndSubFromParam,
  namesMatch,
  findCategoryByLabel,
} from "./categoryNavTree";
import MobileStorefront from "./MobileStorefront";
import AutoSwipeGallery from "./AutoSwipeGallery";
import HeroBannerGallery from "./HeroBannerGallery";
import ShopHeroSlider from "./ShopHeroSlider";
import { defaultHeroImages } from "@/lib/shop-storefront-defaults";
import {
  matchesAttribute,
  collectUniqueAttributes,
} from "@/lib/product-attributes";
import { useShopCatalogue, useShopSections } from "@/hooks/useShopCatalogue";
import { mergeSelectedFacetOptions, SHOP_LIST_DEFAULT_LIMIT, toStorefrontProduct } from "@/lib/shop-catalogue";
import { applyVariantToProduct, getCartLineKey } from "@/lib/shop-variants";
import { localizeShopText, useLanguage } from "@/lib/i18n";

const PRODUCTS_PER_BATCH = SHOP_LIST_DEFAULT_LIMIT;

export function cloudinaryCardImageUrl(value, width = 480) {
  const src = normalizeShopImageUrl(value);
  if (!/^https:\/\/res\.cloudinary\.com\//i.test(src)) return src;
  // Do not download the original product upload for a small catalogue card.
  // `f_auto` selects the best browser format and `q_auto` keeps the payload
  // small while retaining useful product detail.
  // Skip if a transform is already present (avoid double-transform URLs).
  if (/\/image\/upload\/[^/]+,[^/]+\//.test(src)) return src;
  return src.replace('/image/upload/', `/image/upload/f_auto,q_auto,c_limit,w_${width}/`);
}

export function normalizeShopImageUrl(value) {
  const imageUrl = String(value || '').trim();
  if (!imageUrl) return '';
  if (/^(?:https?:|data:image\/|blob:|\/)/i.test(imageUrl)) return imageUrl;
  if (/^(?:www\.)/i.test(imageUrl)) return `https://${imageUrl}`;
  // Older product records sometimes contain `uploads/file.jpg` without the
  // leading slash, which would otherwise resolve relative to /ShopNow.
  return `/${imageUrl}`;
}

function imageValue(value) {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object') return value.secure_url || value.url || value.image_url || '';
  return '';
}

export function getProductImage(product, category = null) {
  if (!product || typeof product !== 'object') return '';
  const direct = [product.image, product.image_url, product.imageUrl, product.product_image]
    .map(imageValue).find(Boolean);
  if (direct) return normalizeShopImageUrl(direct);
  const gallery = Array.isArray(product.images) ? product.images : [];
  const galleryImage = gallery.map(imageValue).find(Boolean);
  if (galleryImage) return normalizeShopImageUrl(galleryImage);

  if (Array.isArray(category)) {
    const catName = typeof product.category === 'object' ? product.category?.name : product.category;
    const found = category.find((c) => c.name?.toLowerCase() === String(catName || '').trim().toLowerCase());
    if (found?.image) return normalizeShopImageUrl(imageValue(found.image));
  }
  const cat = (category && !Array.isArray(category)) ? category : (typeof product.category === 'object' ? product.category : null);
  if (cat?.image) return normalizeShopImageUrl(imageValue(cat.image));
  return '';
}

export function ShopImage({ src, alt = '', className = '', ...props }) {
  const normalizedSrc = normalizeShopImageUrl(src);
  if (!normalizedSrc) return null;

  const isPng = typeof normalizedSrc === 'string' && (/\.png(\?|$)/i.test(normalizedSrc) || normalizedSrc.toLowerCase().includes('.png') || normalizedSrc.includes('image/png'));
  const combinedClassName = [className, isPng ? 'is-png-image' : ''].filter(Boolean).join(' ');

  const isExternal = /^https?:\/\//i.test(normalizedSrc);
  let isNextImageSafe = !isExternal;
  try {
    const hostname = new URL(normalizedSrc).hostname;
    isNextImageSafe = hostname === 'res.cloudinary.com'
      || hostname === 'images.unsplash.com'
      || hostname.endsWith('pinimg.com');
  } catch {
    isNextImageSafe = !isExternal;
  }

  // Product URLs can point to any supplier's CDN. Use a regular image for
  // those URLs so Next.js remote-host allowlisting cannot hide valid images.
  if (isExternal && !isNextImageSafe) {
    const { fill, sizes, quality, priority, unoptimized, style, fetchPriority, ...imgProps } = props;
    // eslint-disable-next-line @next/next/no-img-element
    return <img
      {...imgProps}
      className={combinedClassName}
      src={normalizedSrc}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={fetchPriority || (priority ? 'high' : 'auto')}
      decoding={priority ? 'sync' : 'async'}
      style={{
        ...(fill ? { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' } : {}),
        ...style,
      }}
    />;
  }

  return <Image src={normalizedSrc} alt={alt} className={combinedClassName} {...props} unoptimized={!isNextImageSafe} />;
}

function OptimizedImage({ src, alt = '', ...props }) {
  let unoptimized = false;
  try {
    if (!String(src).startsWith('/')) {
      const hostname = new URL(src).hostname;
      unoptimized = hostname !== 'res.cloudinary.com' && hostname !== 'images.unsplash.com' && !hostname.endsWith('pinimg.com');
    }
  } catch {
    unoptimized = true;
  }
  return <ShopImage src={src} alt={alt} unoptimized={unoptimized} {...props} />;
}

function categoryStyle(name = "") {
  const value = name.toLowerCase();
  if (/cement|concrete/.test(value)) return { tone: "sand", Icon: Package };
  if (/steel|iron|tmt/.test(value)) return { tone: "blue", Icon: Wrench };
  if (/sand|gravel|aggregate/.test(value)) return { tone: "cream", Icon: Mountain };
  if (/brick|block/.test(value)) return { tone: "coral", Icon: Hammer };
  if (/paint|colour/.test(value)) return { tone: "mint", Icon: PaintBucket };
  if (/tile|floor|marble|glass/.test(value)) return { tone: "lavender", Icon: Grid3X3 };
  if (/plumb|pipe|sanitary|faucet|sink|tank/.test(value)) return { tone: "blue", Icon: Wrench };
  if (/electr|switch|socket|mcb|wire|cable|light/.test(value)) return { tone: "sand", Icon: Sparkles };
  if (/carpentry|timber|plywood|hpl|wood/.test(value)) return { tone: "coral", Icon: Hammer };
  if (/hardware|furniture|hinges|lock|handle|fittings/.test(value)) return { tone: "green", Icon: ShieldCheck };
  if (/chemical|waterproof|sealant|admixture/.test(value)) return { tone: "mint", Icon: Package };
  if (/launch|arrival|new/.test(value)) return { tone: "blue", Icon: Sparkles };
  if (/building/.test(value)) return { tone: "sand", Icon: Mountain };
  return { tone: "green", Icon: Package };
}

function ProductVisual({ image, category, name, compact = false, priority = false }) {
  const { tone, Icon } = categoryStyle(category?.name || name);
  return (
    <div className={`store-visual store-visual-${tone}${compact ? " store-visual-compact" : ""}`}>
      {image || category?.image ? (
        <OptimizedImage
          src={cloudinaryCardImageUrl(image || category.image, compact ? 160 : 480)}
          alt={name}
          fill
          sizes={compact ? '68px' : '(max-width: 560px) 50vw, (max-width: 900px) 33vw, 25vw'}
          quality={70}
          priority={priority}
          style={{ objectFit: 'contain' }}
        />
      ) : (
        <><span className="store-visual-ring" /><Icon size={compact ? 27 : 54} strokeWidth={1.4} aria-hidden="true" /></>
      )}
    </div>
  );
}

function unitPrice(product, quantity = 1) {
  const base = Number(product.price) || 0;
  const tier = (product.bulk_pricing || []).filter((entry) => quantity >= Number(entry.min_quantity)).sort((a, b) => Number(b.min_quantity) - Number(a.min_quantity))[0];
  return tier ? Number(tier.price) : base;
}

export function displayUnit(value, fallback = 'unit') {
  return String(value || '').trim().replace(/^per\s+/i, '') || fallback;
}

export function getLowestBulkPrice(product) {
  if (!product) return null;
  const tiers = Array.isArray(product.bulk_pricing) ? product.bulk_pricing : [];
  const valid = tiers
    .map((t) => Number(t.price))
    .filter((p) => Number.isFinite(p) && p > 0);
  if (valid.length > 0) {
    return Math.min(...valid);
  }
  return null;
}

export function formatPromoSpend(value) {
  const num = Number(value) || 0;
  if (num >= 1000 && num % 1000 === 0) {
    return `${num / 1000}k`;
  }
  return `₹${num.toLocaleString('en-IN')}`;
}

export function productMatchesPromoCategories(product, applicableCategories) {
  if (!Array.isArray(applicableCategories) || applicableCategories.length === 0) {
    return true; // Empty array means applies to ALL materials & categories!
  }
  const rawCat = typeof product?.category === 'object' ? product?.category?.name : product?.category;
  const catNames = [
    rawCat,
    product?.category_name,
    product?.categoryName,
    product?.category?.title,
    product?.subcategory,
    product?.name,
  ].filter(Boolean).map((v) => String(v).trim().toLowerCase());

  return applicableCategories.some((c) => {
    const target = String(c).trim().toLowerCase();
    if (!target) return false;
    return catNames.some((cat) => cat === target || cat.includes(target) || target.includes(cat));
  });
}

export function getProductPromotions(product, promotions = []) {
  if (!promotions || !Array.isArray(promotions) || promotions.length === 0) return [];
  return promotions.filter((p) => {
    if (!p.is_active) return false;
    return productMatchesPromoCategories(product, p.applicable_categories);
  });
}

export function getProductPromotion(product, promotions = []) {
  const matches = getProductPromotions(product, promotions);
  if (matches.length === 0) return null;
  const discountPromo = matches.find((p) => p.promo_type === 'percentage' || p.promo_type === 'flat');
  return discountPromo || matches[0];
}

export function getProductFreeShippingPromo(product, promotions = []) {
  if (!promotions || !Array.isArray(promotions) || promotions.length === 0) return null;
  return promotions.find((p) => {
    if (!p.is_active || p.promo_type !== 'free_shipping') return false;
    return productMatchesPromoCategories(product, p.applicable_categories);
  }) || null;
}

function productCanOrder(product, selectedCity) {
  const normalizedCity = (selectedCity || "").trim().toLowerCase();
  const cityUnavailable = Boolean(
    normalizedCity &&
    Array.isArray(product.available_cities) &&
    product.available_cities.length > 0 &&
    !product.available_cities.some((city) => city && city.trim().toLowerCase() === normalizedCity)
  );
  const outOfStock = Boolean(product.fromSupplier && Number(product.quantity) <= 0);
  return !cityUnavailable && !outOfStock;
}

function discountPercent(product) {
  const price = Number(product?.price);
  const originalPrice = Number(product?.compare_at_price);
  return originalPrice > price && price > 0
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;
}

function offerMatches(offer, product, category) {
  const same = (left, right) => !left || String(left).trim().toLowerCase() === String(right || '').trim().toLowerCase();
  return same(offer.category, category?.name) && same(offer.subcategory, product.subcategory) && same(offer.brand, product.brand);
}

function applyOffer(product, offer) {
  if (!offer || !(Number(product.price) > 0)) return product;
  const basePrice = Number(product.price);
  const discount = offer.discount_type === 'fixed'
    ? Number(offer.discount_value)
    : basePrice * Number(offer.discount_value) / 100;
  const salePrice = Math.max(0.01, Number((basePrice - discount).toFixed(2)));
  if (salePrice >= basePrice) return product;
  const percent = Math.round(((basePrice - salePrice) / basePrice) * 100);
  return {
    ...product,
    price: salePrice,
    compare_at_price: Math.max(Number(product.compare_at_price) || 0, basePrice),
    offer: { ...offer, display_badge: offer.badge_text || `${percent}% OFF` },
  };
}

function directCartProduct(product) {
  return Number(product?.variant_count) === 1 && product?.default_variant
    ? applyVariantToProduct(product, product.default_variant)
    : product;
}

export function groupShopProductsByName(products = []) {
  const groups = new Map();
  products.forEach((product) => {
    const category = String(product.category?.name || '').trim().toLowerCase();
    const name = String(product.name || '').trim().toLowerCase().replace(/\s+/g, ' ');
    const hasOwnVariants = Number(product.variant_count) > 1 || Array.isArray(product.listing_options);
    const key = !name || hasOwnVariants ? `product:${product.product_id || product.id}` : `${category}:${name}`;
    groups.set(key, [...(groups.get(key) || []), product]);
  });

  return [...groups.values()].map((options) => {
    if (options.length < 2) return options[0];
    const orderedOptions = [...options].sort((a, b) => (Number(a.price) || Infinity) - (Number(b.price) || Infinity));
    const cheapest = orderedOptions[0];
    const prices = orderedOptions.map((product) => Number(product.price)).filter((price) => Number.isFinite(price) && price > 0);
    const purchasableCount = orderedOptions.filter((product) => Number(product.quantity) > 0 && product.stock_status !== 'out_of_stock').length;
    return {
      ...cheapest,
      price: prices[0] || cheapest.price,
      min_price: prices.length ? Math.min(...prices) : cheapest.price,
      max_price: prices.length ? Math.max(...prices) : cheapest.price,
      variant_count: orderedOptions.length,
      purchasable_variant_count: purchasableCount,
      has_variants: true,
      listing_options: orderedOptions.map((product, index) => ({ ...product, option_label: `Option ${index + 1}` })),
    };
  });
}

function cartQuantityForProduct(cart, product) {
  const target = directCartProduct(product);
  return cart.find((item) => getCartLineKey(item.product) === getCartLineKey(target))?.quantity || 0;
}

const ProductCard = memo(function ProductCard({ product, quantity, canAdd, onAdd, onChangeQty, onOptions, onQuote, onBuy, selectedCity, promotions = [], shippingSettings, priority = false, singleAction = false }) {
  const router = useRouter();
  const { language, t } = useLanguage();
  const productName = product.name_hi || localizeShopText(language, product.name);
  const productImage = getProductImage(product, product.category);
  const price = Number(product.price);
  const hasFixedPrice = Number.isFinite(price) && price > 0;
  const discount = discountPercent(product);
  const discountBadge = product.offer?.display_badge || `${discount}% OFF`;
  const normalizedCity = (selectedCity || "").trim().toLowerCase();
  const cityUnavailable = Boolean(
    normalizedCity &&
    Array.isArray(product.available_cities) &&
    product.available_cities.length > 0 &&
    !product.available_cities.some((city) => city && city.trim().toLowerCase() === normalizedCity)
  );
  const variantCount = Number(product.variant_count) || 0;
  const purchasableVariantCount = Number(product.purchasable_variant_count) || 0;
  const cartProduct = directCartProduct(product);
  const outOfStock = product.has_variants
    ? purchasableVariantCount === 0
    : Boolean(product.fromSupplier && Number(product.quantity) <= 0);
  const canOrder = !cityUnavailable && !outOfStock;
  const detailId = product.product_id || (String(product.id).startsWith('supplier-') ? product.id.replace('supplier-', '') : product.id);
  const detailHref = `/ShopNow/${detailId}`;

  // Bulk pricing & promotion logic
  const lowestBulkPrice = getLowestBulkPrice(product);
  const activePromos = getProductPromotions(product, promotions);

  return (
    <article
      className="store-product-card"
      data-product-id={detailId}
      onClick={(event) => {
        // Links and purchase controls keep their own behavior. Clicking any
        // other part of a carousel card reliably opens its product detail.
        if (event.defaultPrevented || event.target.closest('a, button, input, select, textarea, label')) return;
        router.push(detailHref);
      }}
    >
      {(product.offer?.display_badge || discount > 0) && (
        <span className="store-discount-badge">{language === 'HI' ? discountBadge.replace(/OFF/gi, 'छूट') : discountBadge}</span>
      )}
      <Link
        href={detailHref}
        className="store-product-image-button"
        aria-label={`View ${product.name} details`}
        onClick={() => {
          try {
            sessionStorage.setItem('MTBOSS-shop-scroll', JSON.stringify({
              path: window.location.pathname + window.location.search,
              y: window.scrollY || 0,
            }));
          } catch { /* ignore */ }
        }}
      >
        <ProductVisual image={productImage} category={product.category} name={product.name} priority={priority} />
      </Link>
      <div className="store-product-details">
        {/* Delivery / Trust & Promotion Line */}
        <div className="store-card-promo-section">
          <div className="store-delivery-trust-row">
            <span className="store-trust-item">
              <CreditCard size={11} /> {t("payOnDeliveryShort")}
            </span>
          </div>

          {activePromos.length > 0 ? (
            activePromos.slice(0, 1).map((promo) => {
              const isFreeShipping = promo.promo_type === 'free_shipping';
              const promoSpendText = promo.min_cart_value > 0 ? `${t("ordersAbove")} ${formatPromoSpend(promo.min_cart_value)}` : t("allOrders");
              return (
                <div key={promo.id || promo.name} className="store-card-blue-promo">
                  <Truck size={12} />
                  <span>{isFreeShipping ? t("freeDelivery") : `${promo.discount_value}% ${t("discount")}`} {promoSpendText}</span>
                </div>
              );
            })
          ) : (
            <div className="store-card-blue-promo">
              <Truck size={12} />
              <span>{t("freeDeliveryAbove")}</span>
            </div>
          )}
        </div>

        {/* Product Title */}
        <Link
          href={detailHref}
          className="store-product-title"
          title={productName}
        >
          <h3>{productName}</h3>
        </Link>

        {/* Price row (MRP strikethrough + Current Price) */}
        <div className="store-product-price-slot">
          {hasFixedPrice ? (
            <div className="store-product-price">
              {Number(product.compare_at_price) > price && (
                <del>₹{Number(product.compare_at_price).toLocaleString('en-IN')}</del>
              )}
              <strong>{variantCount > 1 && Number(product.max_price) > price ? 'From ' : ''}₹{price.toLocaleString('en-IN')}</strong>
            </div>
          ) : null}
        </div>

        {/* Bulk Prices link (Image 2 style: Unlock Bulk Prices of ₹...) */}
        {lowestBulkPrice ? (
          <button
            type="button"
            className="store-bulk-price-link"
            onClick={(e) => {
              e.stopPropagation();
              onQuote(product);
            }}
            title="Unlock bulk pricing — click to view tiers & request bulk quote"
          >
            Unlock Bulk Prices of ₹{lowestBulkPrice.toLocaleString('en-IN')}
          </button>
        ) : null}

        <div className="store-product-footer">
          {cityUnavailable && <span className="store-stock-note store-stock-note-red">{language === 'HI' ? `${selectedCity} में स्टॉक उपलब्ध नहीं` : `Out of stock in ${selectedCity}`}</span>}
          {outOfStock && !cityUnavailable && <span className="store-stock-note store-stock-note-red">Currently out of stock</span>}

          <div className={`store-product-actions${singleAction ? ' store-product-actions-single' : ''}`}>
            {singleAction ? (
              quantity > 0 && variantCount <= 1 ? (
                <div className="store-quantity-control" aria-label={`${product.name} quantity in cart`}>
                  <button type="button" onClick={() => onChangeQty(cartProduct, -1)} aria-label={`Remove one ${product.name}`}><Minus size={14} /></button>
                  <span style={{ fontWeight: 800 }}>{quantity}</span>
                  <button type="button" disabled={!canOrder} onClick={() => onChangeQty(cartProduct, 1)} aria-label={`Add one ${product.name}`}><Plus size={14} /></button>
                </div>
              ) : (
                <button
                  type="button"
                  className={`store-add-btn ${variantCount <= 1 && !canOrder ? 'opacity-50 cursor-not-allowed' : ''}`}
                  disabled={variantCount > 1 ? false : (!canAdd || !canOrder)}
                  onClick={(event) => variantCount > 1 ? onOptions(product, event) : onAdd(cartProduct, event)}
                >
                  {variantCount > 1 ? `${variantCount} Options` : !canOrder ? t('outOfStock') : t('add')}
                </button>
              )
            ) : <>
            <button
              type="button"
              className={`store-buy-btn ${!canOrder ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={!canOrder}
              onClick={() => variantCount > 1 ? onOptions(product) : onBuy(cartProduct)}
            >
              {t("buyNow")}
            </button>

            {quantity ? (
              <div className="store-quantity-control" aria-label={`${product.name} quantity in cart`}>
                <button
                  type="button"
                  onClick={() => onChangeQty(cartProduct, -1)}
                  aria-label={`Remove one ${product.name}`}
                >
                  <Minus size={14} />
                </button>
                <span style={{ fontWeight: 800 }}>{quantity}</span>
                <button
                  type="button"
                  disabled={!canOrder}
                  onClick={() => onChangeQty(cartProduct, 1)}
                  aria-label={`Add one ${product.name}`}
                >
                  <Plus size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className={`store-add-btn ${!canOrder ? 'opacity-50 cursor-not-allowed' : ''}`}
                disabled={!canAdd || !canOrder}
                onClick={(e) => variantCount > 1 ? onOptions(product, e) : onAdd(cartProduct, e)}
              >
                {!canOrder ? t("outOfStock") : variantCount > 1 ? `${variantCount} Options` : t("add")}
              </button>
            )}
            </>}
          </div>
        </div>
      </div>
    </article>
  );
});

function VariantOptionsModal({ product, variants, loading, error, cart, onRetry, onAdd, onChangeQty, onClose, returnFocusRef }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const returnFocusNode = returnFocusRef.current;
    const dialog = dialogRef.current;
    const focusable = () => [...(dialog?.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])') || [])];
    focusable()[0]?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab') return;
      const nodes = focusable();
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      returnFocusNode?.focus?.();
    };
  }, [onClose, returnFocusRef]);

  return (
    <div className="store-variant-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section ref={dialogRef} className="store-variant-modal" role="dialog" aria-modal="true" aria-labelledby="variant-options-title">
        <header className="store-variant-header">
          <h2 id="variant-options-title">{product.name}</h2>
          <button type="button" onClick={onClose} aria-label="Close product options"><X size={20} /></button>
        </header>
        <div className="store-variant-body" aria-live="polite">
          {loading ? <div className="store-variant-state">Loading options…</div> : error ? (
            <div className="store-variant-state" role="alert"><p>{error}</p><button type="button" onClick={onRetry}>Retry</button></div>
          ) : !variants.length ? <div className="store-variant-state">No active options are currently available.</div> : variants.map((variant, index) => {
            const isListingOption = Array.isArray(product.listing_options);
            const selectedProduct = isListingOption
              ? { ...variant, variant_id: null, variant_title: '', fromSupplier: true }
              : applyVariantToProduct(product, variant);
            const quantity = cart.find((item) => getCartLineKey(item.product) === getCartLineKey(selectedProduct))?.quantity || 0;
            const unavailable = Number(variant.quantity) <= 0 || variant.stock_status === 'out_of_stock';
            const price = Number(variant.price) || 0;
            const mrp = Number(variant.mrp) || 0;
            return (
              <article key={`${variant.product_id || variant.id}-${variant.variant_id || ''}`} className="store-variant-row">
                <ProductVisual image={variant.image_url || variant.image || product.image} category={product.category} name={variant.option_label || variant.label || variant.name} />
                <div className="store-variant-info">
                  <strong>{isListingOption ? (variant.option_label || `Option ${index + 1}`) : (variant.label || variant.name)}</strong>
                  {variant.sku && <span>SKU: {variant.sku}</span>}
                  <div><b>₹{price.toLocaleString('en-IN')}</b>{mrp > price && <del>₹{mrp.toLocaleString('en-IN')}</del>}</div>
                  <span className={unavailable ? 'store-variant-unavailable' : ''}>{unavailable ? 'Out of stock' : `${variant.quantity} available`}</span>
                </div>
                <div className="store-variant-action">
                  {quantity ? (
                    <div className="store-quantity-control" aria-label={`${variant.label} quantity in cart`}>
                      <button type="button" onClick={() => onChangeQty(selectedProduct, -1)} aria-label={`Remove one ${variant.label}`}><Minus size={14} /></button>
                      <span>{quantity}</span>
                      <button type="button" disabled={unavailable || quantity >= Number(variant.quantity)} onClick={() => onChangeQty(selectedProduct, 1)} aria-label={`Add one ${variant.label}`}><Plus size={14} /></button>
                    </div>
                  ) : (
                    <button type="button" className="store-add-btn" disabled={unavailable} onClick={(event) => onAdd(selectedProduct, event)}>{unavailable ? 'Out of stock' : 'Add'}</button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/**
 * A single-row product rail for the Shop Now home page. It deliberately wraps
 * the existing ProductCard so pricing, cart, Buy Now and product links stay
 * exactly the same as the catalogue cards.
 */
const ProductCarousel = memo(function ProductCarousel({
  products,
  sectionId,
  cart,
  canAdd,
  onAdd,
  onChangeQty,
  onOptions,
  onQuote,
  onBuy,
  selectedCity,
  promotions,
  shippingSettings,
  grid = false,
  singleAction = false,
}) {
  const railRef = useRef(null);
  const interactingRef = useRef(false);
  const resumeTimerRef = useRef(null);
  const scrollTimerRef = useRef(null);

  const clearResumeTimer = useCallback(() => {
    if (resumeTimerRef.current) {
      window.clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
  }, []);

  const pauseAfterInteraction = useCallback((delay = 2000) => {
    interactingRef.current = true;
    clearResumeTimer();
    resumeTimerRef.current = window.setTimeout(() => {
      interactingRef.current = false;
      resumeTimerRef.current = null;
    }, delay);
  }, [clearResumeTimer]);

  const getCardStep = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return 260;
    const firstItem = rail.querySelector('.store-product-carousel-item');
    if (firstItem) {
      const parent = firstItem.parentElement;
      const gap = parent ? (parseFloat(window.getComputedStyle(parent).gap) || 14) : 14;
      return firstItem.getBoundingClientRect().width + gap;
    }
    return 260;
  }, []);

  const normalizeLoop = useCallback(() => {
    const rail = railRef.current;
    const items = rail?.querySelectorAll('.store-product-carousel-item');
    if (!items?.[products.length]) return;
    const cycle = items[products.length].getBoundingClientRect().left - items[0].getBoundingClientRect().left;
    if (cycle <= 0) return;
    const position = rail.scrollLeft;
    // Keep a wide buffer between the two boundaries. Fractional card widths
    // can round scrollLeft below a boundary and otherwise trigger endless resets.
    const target = position < cycle * 0.5 ? position + cycle : position >= cycle * 2 - 1 ? position - cycle : position;
    if (target !== position) {
      // Rebase onto identical cards instantly; CSS smooth scrolling must never
      // animate this bookkeeping movement backwards through the catalogue.
      rail.scrollTo({ left: target, behavior: 'instant' });
      if (rail.dataset.dragScroll) rail.dataset.dragScroll = String(Number(rail.dataset.dragScroll) + target - position);
    }
  }, [products.length]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail || !products.length) return;
    normalizeLoop();
    const observer = new ResizeObserver(normalizeLoop);
    observer.observe(rail);
    return () => observer.disconnect();
  }, [normalizeLoop, products.length]);

  const scrollNextProduct = useCallback(() => {
    const rail = railRef.current;
    if (!rail || !products.length) return;
    if (interactingRef.current) return;

    const step = getCardStep();
    normalizeLoop();
    rail.scrollBy({ left: step, behavior: 'smooth' });
  }, [getCardStep, products.length, normalizeLoop]);

  const stopAutoScroll = useCallback(() => {
    if (scrollTimerRef.current) {
      clearInterval(scrollTimerRef.current);
      scrollTimerRef.current = null;
    }
  }, []);

  const startAutoScroll = useCallback(() => {
    const rail = railRef.current;
    if (grid || !rail || products.length < 2 || scrollTimerRef.current) return;
    let reducedMotion = false;
    try { reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { /* ignore */ }
    if (reducedMotion) return;

    // Start as soon as the shop opens, then keep moving one complete card at a time.
    scrollTimerRef.current = window.setInterval(() => {
      scrollNextProduct();
    }, 1500);
  }, [grid, products.length, scrollNextProduct]);

  useEffect(() => {
    const startTimer = window.setTimeout(startAutoScroll, 1200);
    return () => window.clearTimeout(startTimer);
  }, [startAutoScroll]);

  useEffect(() => {
    return () => {
      stopAutoScroll();
      clearResumeTimer();
    };
  }, [stopAutoScroll, clearResumeTimer]);

  if (!products.length) return null;
  return (
    <div
      className={grid ? "store-all-products-grid" : "store-product-carousel"}
    >
      <div
        ref={railRef}
        className={grid ? "store-all-products-viewport" : "store-product-carousel-viewport"}
        onWheel={(event) => {
          pauseAfterInteraction();
          if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
            event.currentTarget.scrollLeft += event.deltaY;
          }
        }}
        onScroll={normalizeLoop}
        onTouchStart={() => pauseAfterInteraction(1200)}
        onPointerDown={(event) => {
          if (event.pointerType !== 'mouse') return;
          event.currentTarget.dataset.dragStart = String(event.clientX);
          event.currentTarget.dataset.dragScroll = String(event.currentTarget.scrollLeft);
        }}
        onPointerMove={(event) => {
          const start = Number(event.currentTarget.dataset.dragStart);
          if (!Number.isFinite(start) || !event.currentTarget.dataset.dragStart) return;
          if (event.buttons === 1) {
            event.currentTarget.scrollLeft = Number(event.currentTarget.dataset.dragScroll) + start - event.clientX;
            pauseAfterInteraction();
          }
        }}
        onPointerUp={(event) => { delete event.currentTarget.dataset.dragStart; delete event.currentTarget.dataset.dragScroll; }}
        onPointerLeave={(event) => { delete event.currentTarget.dataset.dragStart; delete event.currentTarget.dataset.dragScroll; }}
      >
        <div className={grid ? "store-all-products-track" : "store-product-carousel-track"}>
          {(grid ? [0] : [0, 1, 2]).map((group) => products.map((product, index) => (
            <div
              className="store-product-carousel-item"
              key={`${sectionId}-${group}-${product.id}-${index}`}
              onMouseEnter={stopAutoScroll}
              onMouseLeave={startAutoScroll}
            >
              <ProductCard
                product={product}
                quantity={cartQuantityForProduct(cart, product)}
                canAdd={canAdd}
                onAdd={onAdd}
                onChangeQty={onChangeQty}
                onOptions={onOptions}
                onQuote={onQuote}
                onBuy={onBuy}
                selectedCity={selectedCity}
                promotions={promotions}
                shippingSettings={shippingSettings}
                priority={group === 1 && index < 2}
                singleAction={singleAction}
              />
            </div>
          )))}
        </div>
      </div>
    </div>
  );
});


function FilterPopover({ label, options = [], selected = [], onToggle, onReset, isOpen, onOpen, onClose }) {
  if (!options || options.length === 0) return null;
  const selectedCount = selected.length;
  const hasSelected = selectedCount > 0;

  return (
    <div className="homerun-filter-popover-wrap">
      <button
        type="button"
        className={`homerun-filter-trigger ${isOpen ? 'is-open' : ''} ${hasSelected ? 'has-selected' : ''}`}
        onClick={isOpen ? onClose : onOpen}
        aria-expanded={isOpen}
      >
        <span>{label}{hasSelected ? ` (${selectedCount})` : ''}</span>
        <ChevronDown
          size={14}
          style={{
            transform: isOpen ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.15s ease'
          }}
        />
      </button>

      {isOpen && (
        <div className="homerun-filter-popover">
          <div className="homerun-filter-popover-header">
            <span>{selectedCount} selected</span>
            {hasSelected && (
              <button
                type="button"
                className="homerun-filter-popover-reset"
                onClick={onReset}
              >
                Reset
              </button>
            )}
          </div>
          <div className="homerun-filter-popover-list">
            {options.map((opt) => {
              const val = typeof opt === 'object' ? opt.value : opt;
              const lbl = typeof opt === 'object' ? opt.label : opt;
              const count = typeof opt === 'object' ? opt.count : undefined;
              const isChecked = selected.includes(val);
              return (
                <label key={val} className="homerun-filter-option">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onToggle(val)}
                  />
                  <span>{lbl}</span>
                  {count !== undefined && count !== null && (
                    <span style={{ color: '#9ca3af', fontSize: '12px' }}>({count})</span>
                  )}
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function PriceSortPopover({ selectedPriceRanges = [], priceOptions = [], onTogglePriceRange, onResetPrice, isOpen, onOpen, onClose }) {
  const hasSelected = selectedPriceRanges.length > 0;
  const options = priceOptions.length
    ? priceOptions
    : [
      { label: 'Under ₹500', value: 'under-500' },
      { label: '₹500 - ₹1,000', value: '500-1000' },
      { label: '₹1,000 - ₹5,000', value: '1000-5000' },
      { label: 'Above ₹5,000', value: 'above-5000' },
    ];
  return (
    <div className="homerun-filter-popover-wrap">
      <button
        type="button"
        className={`homerun-filter-trigger ${isOpen ? 'is-open' : ''} ${hasSelected ? 'has-selected' : ''}`}
        onClick={isOpen ? onClose : onOpen}
        aria-expanded={isOpen}
      >
        <span>Price{hasSelected ? ` (${selectedPriceRanges.length})` : ''}</span>
        <ChevronDown
          size={14}
          style={{
            transform: isOpen ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.15s ease'
          }}
        />
      </button>

      {isOpen && (
        <div className="homerun-filter-popover" style={{ minWidth: 200 }}>
          <div className="homerun-filter-popover-header">
            <span>{selectedPriceRanges.length} selected</span>
            {hasSelected && (
              <button
                type="button"
                className="homerun-filter-popover-reset"
                onClick={onResetPrice}
              >
                Reset
              </button>
            )}
          </div>
          <div className="homerun-filter-popover-list">
            {options.map((opt) => (
              <label key={opt.value} className="homerun-filter-option">
                <input
                  type="checkbox"
                  checked={selectedPriceRanges.includes(opt.value)}
                  onChange={() => onTogglePriceRange(opt.value)}
                />
                <span>{opt.label}</span>
                {opt.count != null && (
                  <span style={{ color: '#9ca3af', fontSize: '12px' }}>({opt.count})</span>
                )}
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function HomeFeaturedCarousel({ products, loading, cart, onAdd, onChangeQty, onQuote, onBuy, selectedCity, promotions = [], shippingSettings, sectionId = "home-featured-products", title = "Featured Products", grid = false, singleAction = false }) {
  const [variantProduct, setVariantProduct] = useState(null);
  const [variantOptions, setVariantOptions] = useState([]);
  const [variantLoading, setVariantLoading] = useState(false);
  const [variantError, setVariantError] = useState('');
  const variantRequestRef = useRef(null);
  const variantReturnFocusRef = useRef(null);
  const closeVariantOptions = useCallback(() => {
    variantRequestRef.current?.abort();
    setVariantProduct(null);
    setVariantOptions([]);
    setVariantError('');
  }, []);
  const loadVariantOptions = useCallback(async (product) => {
    if (!product) return;
    variantRequestRef.current?.abort();
    const controller = new AbortController();
    variantRequestRef.current = controller;
    setVariantLoading(true);
    setVariantError('');
    if (Array.isArray(product.listing_options)) {
      setVariantOptions(product.listing_options);
      try {
        const params = new URLSearchParams({
          search: product.name || '',
          category: product.category?.name || '',
          page: '1',
          limit: '48',
          fresh: '1',
        });
        const firstResponse = await fetch(`/api/shop-material-options?${params}`, { signal: controller.signal, cache: 'no-store' });
        const firstData = await firstResponse.json();
        if (!firstResponse.ok || !firstData?.success) throw new Error(firstData?.error || 'Could not load product options');
        const pagination = firstData.data?.pagination || {};
        const pageCount = Math.min(10, Number(pagination.totalPages) || 1);
        const otherPages = await Promise.all(Array.from({ length: pageCount - 1 }, async (_, index) => {
          const nextParams = new URLSearchParams(params);
          nextParams.set('page', String(index + 2));
          const response = await fetch(`/api/shop-material-options?${nextParams}`, { signal: controller.signal, cache: 'no-store' });
          const data = await response.json();
          if (!response.ok || !data?.success) throw new Error(data?.error || 'Could not load product options');
          return data.data?.products || [];
        }));
        const categoryName = String(product.category?.name || '').trim().toLowerCase();
        const productName = String(product.name || '').trim().toLowerCase().replace(/\s+/g, ' ');
        const matches = [firstData.data?.products || [], ...otherPages]
          .flat()
          .filter((entry) => String(entry.name || '').trim().toLowerCase().replace(/\s+/g, ' ') === productName
            && String(entry.category || '').trim().toLowerCase() === categoryName)
          .map((entry) => toStorefrontProduct(entry))
          .filter(Boolean);
        if (matches.length > 1) {
          matches.sort((a, b) => (Number(a.price) || Infinity) - (Number(b.price) || Infinity));
          setVariantOptions(matches.map((entry, index) => ({ ...entry, option_label: `Option ${index + 1}` })));
        }
      } catch {
        // The grouped products already provide usable options; keep those visible
        // if the refresh request fails.
      } finally {
        if (!controller.signal.aborted) setVariantLoading(false);
      }
      return;
    }
    try {
      const id = product.product_id || String(product.id).replace(/^supplier-/, '');
      const response = await fetch(`/api/shop-products/${encodeURIComponent(id)}/variants`, { signal: controller.signal, cache: 'no-store' });
      const data = await response.json();
      if (!response.ok || !data?.success) throw new Error(data?.error || 'Could not load product options');
      setVariantOptions(Array.isArray(data.data?.variants) ? data.data.variants : []);
    } catch (error) {
      if (error?.name !== 'AbortError') setVariantError(error?.message || 'Could not load product options');
    } finally {
      if (!controller.signal.aborted) setVariantLoading(false);
    }
  }, []);
  const openVariantOptions = useCallback((product, event) => {
    variantReturnFocusRef.current = event?.currentTarget || document.activeElement;
    setVariantProduct(product);
    setVariantOptions([]);
    loadVariantOptions(product);
  }, [loadVariantOptions]);

  return (
    <div className="shop-page home-featured-carousel">
      {variantProduct && <VariantOptionsModal product={variantProduct} variants={variantOptions} loading={variantLoading} error={variantError} cart={cart} onRetry={() => loadVariantOptions(variantProduct)} onAdd={onAdd} onChangeQty={onChangeQty} onClose={closeVariantOptions} returnFocusRef={variantReturnFocusRef} />}
      <section className="store-section" aria-labelledby={`${sectionId}-heading`}>
        <div className="store-section-heading">
          {/* <div><span className="store-section-kicker">HANDPICKED FOR YOU</span><h2 id="home-featured-products-heading">Featured Products</h2></div> */}
          {/* <Link href="/ShopNow" className="store-section-note">Shop Now →</Link> */}
        </div>
        {loading ? (
          <div className="store-product-carousel" aria-busy="true"><div className="store-product-carousel-track">{[1, 2, 3, 4, 5, 6].map((item) => <div className="store-product-carousel-item" key={item}><div className="store-product-card animate-pulse" style={{ minHeight: 300 }} /></div>)}</div></div>
        ) : products.length ? (
          <ProductCarousel products={products} sectionId={sectionId} cart={cart} canAdd={cart.length < 20} onAdd={onAdd} onChangeQty={onChangeQty} onOptions={openVariantOptions} onQuote={onQuote} onBuy={onBuy} selectedCity={selectedCity} promotions={promotions} shippingSettings={shippingSettings} grid={grid} singleAction={singleAction} />
        ) : (
          <div className="store-empty">{title} items are being updated. <Link href="/ShopNow">Browse all products →</Link></div>
        )}
      </section>
    </div>
  );
}

export default function Storefront({ categories, products, offers = [], content, loading, cities, selectedCity, setSelectedCity, cart, onAdd, onChangeQty, onQuote, onBuy, onCheckout, activeCoupon, couponCalculation, couponOffers, onApplyCoupon, onSelectCoupon, onClearCoupon, shippingSettings, shippingQuote, promotions = [], onOpenLocationModal }) {
  const { language, t } = useLanguage();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedParentNav, setSelectedParentNav] = useState(null);
  const [selectedSubNav, setSelectedSubNav] = useState(null);
  const [selectedSubNavMembers, setSelectedSubNavMembers] = useState(null);
  const [isAllCategoryFlow, setIsAllCategoryFlow] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [variantProduct, setVariantProduct] = useState(null);
  const [variantOptions, setVariantOptions] = useState([]);
  const [variantLoading, setVariantLoading] = useState(false);
  const [variantError, setVariantError] = useState('');
  const variantRequestRef = useRef(null);
  const variantReturnFocusRef = useRef(null);
  const [sortBy, setSortBy] = useState('featured');
  const [selectedSubcategories, setSelectedSubcategories] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedThicknesses, setSelectedThicknesses] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [selectedMaterials, setSelectedMaterials] = useState([]);
  const [selectedGrades, setSelectedGrades] = useState([]);
  const [selectedPackSizes, setSelectedPackSizes] = useState([]);
  const [selectedPriceRanges, setSelectedPriceRanges] = useState([]);
  const [openFilterMenu, setOpenFilterMenu] = useState(null);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const filtersUrlReadyRef = useRef(false);
  const loadMoreRef = useRef(null);
  // CSS `display:none` still mounts the entire hidden storefront. On desktop
  // that meant the mobile shop (including its quick-services tree and product
  // calculations) ran alongside the desktop shop, occupying the main thread.
  // Mount exactly one storefront for the current viewport instead.
  // null = viewport not measured yet (prevents a desktop fetch flash on phones).
  const [isMobileViewport, setIsMobileViewport] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Warm the hero LCP candidate as soon as storefront content is known.
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const raw = (content?.hero_images || defaultHeroImages || [])[0];
    if (!raw) return undefined;
    const href = /^https:\/\/res\.cloudinary\.com\//i.test(String(raw))
      && !/\/image\/upload\/[^/]+,[^/]+\//.test(String(raw))
      ? String(raw).replace('/image/upload/', '/image/upload/f_auto,q_auto,c_fill,w_900/')
      : String(raw);
    let link = document.querySelector('link[data-shop-hero-preload]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.setAttribute('data-shop-hero-preload', '1');
      document.head.appendChild(link);
    }
    link.href = href;
    return undefined;
  }, [content?.hero_images]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (debouncedSearch) url.searchParams.set('q', debouncedSearch);
    else url.searchParams.delete('q');
    if (sortBy && sortBy !== 'featured') url.searchParams.set('sort', sortBy);
    else url.searchParams.delete('sort');
    window.history.replaceState(window.history.state, '', url);
  }, [debouncedSearch, sortBy]);

  useEffect(() => {
    if (typeof window === 'undefined' || !filtersUrlReadyRef.current) return;
    const url = new URL(window.location.href);
    const setCsv = (key, values) => {
      if (values.length) url.searchParams.set(key, values.join(','));
      else url.searchParams.delete(key);
    };
    setCsv('filter_category', selectedSubcategories);
    setCsv('brand', selectedBrands);
    setCsv('type', selectedTypes);
    setCsv('thickness', selectedThicknesses);
    setCsv('size', selectedSizes);
    setCsv('color', selectedColors);
    setCsv('material', selectedMaterials);
    setCsv('grade', selectedGrades);
    setCsv('pack_size', selectedPackSizes);
    setCsv('priceRange', selectedPriceRanges);
    window.history.replaceState(window.history.state, '', url);
  }, [selectedBrands, selectedColors, selectedGrades, selectedMaterials, selectedPackSizes, selectedPriceRanges, selectedSizes, selectedSubcategories, selectedThicknesses, selectedTypes]);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const syncViewport = () => setIsMobileViewport(media.matches);
    syncViewport();
    media.addEventListener('change', syncViewport);
    return () => media.removeEventListener('change', syncViewport);
  }, []);

  const toggleFilter = (setList, val) => {
    setList((prev) => (prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]));
  };

  const resetAttributeFilters = () => {
    setSelectedSubcategories([]);
    setSelectedBrands([]);
    setSelectedThicknesses([]);
    setSelectedSizes([]);
    setSelectedTypes([]);
    setSelectedColors([]);
    setSelectedMaterials([]);
    setSelectedGrades([]);
    setSelectedPackSizes([]);
    setSelectedPriceRanges([]);
    setOpenFilterMenu(null);
  };

  useEffect(() => {
    const handleGlobalClick = (e) => {
      if (!e.target.closest('.homerun-filter-popover-wrap')) {
        setOpenFilterMenu(null);
      }
    };
    document.addEventListener('pointerdown', handleGlobalClick);
    return () => document.removeEventListener('pointerdown', handleGlobalClick);
  }, []);
  const [cartOverlayTop, setCartOverlayTop] = useState(0);
  const [couponCode, setCouponCode] = useState('');
  const [couponNotice, setCouponNotice] = useState('');
  const [offersOpen, setOffersOpen] = useState(false);
  const [cashbackPreview, setCashbackPreview] = useState(null);
  const searchScrolled = useRef(false);
  const catalogScrollFrame = useRef(null);

  const mainCategories = useMemo(() => {
    return getMainCategories(categories, products);
  }, [categories, products]);
  const mobileShopCategories = useMemo(() => {
    const navigableCategories = categories
      .filter((category) => category?.is_active !== false && category?.name)
      .filter((category) => category.shop_visibility !== 'hidden')
      .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0) || Number(a.id) - Number(b.id));
    const combined = [...mainCategories];
    navigableCategories.forEach((category) => {
      if (combined.some((item) => namesMatch(item.label, category.nav_label || category.name))) return;
      combined.push({
        ...category,
        label: category.nav_label?.trim() || category.name,
        image: category.image || category.images?.[0] || '',
        images: category.images || (category.image ? [category.image] : []),
        dbId: category.id,
      });
    });
    return combined;
  }, [categories, mainCategories]);
  const allAdminCategoryCards = useMemo(() => (
    categories
      .filter((category) => category?.is_active !== false && category?.name)
      .filter((category) => category.shop_visibility !== 'hidden')
      .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0) || Number(a.id) - Number(b.id))
  ), [categories]);

  const currentParentCategory = useMemo(() => {
    if (!selectedParentNav || selectedParentNav === 'all') return null;
    const fromMain = mainCategories.find((m) => namesMatch(m.label, selectedParentNav) || m.id === selectedParentNav);
    if (fromMain) return fromMain;
    const fromAdmin = categories.find((category) => namesMatch(category.nav_label || category.name, selectedParentNav) || String(category.id) === String(selectedParentNav));
    return fromAdmin ? { ...fromAdmin, label: fromAdmin.nav_label || fromAdmin.name } : null;
  }, [categories, mainCategories, selectedParentNav]);

  const parentSubcategories = useMemo(() => {
    if (!currentParentCategory) return [];
    return getSubcategoriesForParent(currentParentCategory, categories, products);
  }, [currentParentCategory, categories, products]);

  const activeCatObj = useMemo(() => {
    return categories.find((c) => String(c.id) === String(activeCategory)) || null;
  }, [categories, activeCategory]);

  const activeSubcats = useMemo(() => {
    if (!activeCatObj) return [];
    const list = [];
    if (Array.isArray(activeCatObj.subcategories) && activeCatObj.subcategories.length > 0) {
      activeCatObj.subcategories.forEach((s) => {
        const name = typeof s === 'object' && s !== null ? s.name : s;
        if (name && !list.some((item) => (typeof item === 'object' ? item.name : item) === name)) list.push(s);
      });
    }
    if (Array.isArray(activeCatObj.types) && activeCatObj.types.length > 0) {
      activeCatObj.types.forEach((t) => {
        if (t && !list.some((item) => (typeof item === 'object' ? item.name : item) === t)) list.push(t);
      });
    }
    if (list.length === 0) {
      const treeMatch = CATEGORY_NAV_TREE.find(
        (p) =>
          p.label.toLowerCase().includes(activeCatObj.name.toLowerCase()) ||
          activeCatObj.name.toLowerCase().includes(p.label.toLowerCase())
      );
      if (treeMatch && Array.isArray(treeMatch.children)) {
        list.push(...treeMatch.children);
      }
    }
    return list;
  }, [activeCatObj]);


  const effectiveCashbackPreview = (Array.isArray(cart) && cart.length > 0) ? cashbackPreview : null;

  useEffect(() => {
    if (!Array.isArray(cart) || cart.length === 0) {
      return;
    }
    const token = localStorage.getItem('token');
    const items = cart.map((item) => ({
      product_id: item.product?.product_id || item.product?.id,
      category_id: item.product?.category?.id,
      category_name: item.product?.category?.name || item.product?.category,
      price: Number(item.product?.price) || 0,
      quantity: Number(item.quantity) || 1,
      total: (Number(item.product?.price) || 0) * (Number(item.quantity) || 1),
    }));

    const subtotal = cart.reduce((sum, it) => sum + (Number(it.product?.price) || 0) * (Number(it.quantity) || 1), 0);
    const discount = (activeCoupon && couponCalculation?.eligible) ? (Number(couponCalculation.discount) || 0) : 0;

    fetch('/api/cashback/preview', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        items,
        subtotal,
        coupon_discount: discount,
        coupon_code: activeCoupon?.code || '',
      }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data) setCashbackPreview(d.data);
      })
      .catch(() => {});
  }, [cart, activeCoupon, couponCalculation]);

  // When user types a search term, scroll the catalog into view automatically
  useEffect(() => {
    const term = search.trim();
    if (term && !searchScrolled.current) {
      searchScrolled.current = true;
      // Small delay lets React render the filtered results before scrolling
      const id = setTimeout(() => {
        document.getElementById('store-products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return () => clearTimeout(id);
    }
    if (!term) searchScrolled.current = false;
  }, [search]);

  // Scroll-lock: add .shop-is-scrolling to .shop-page while scrolling so CSS
  // :hover never sticks on product/category cards during wheel or trackpad scroll.
  // 500ms delay ensures the hover state fully clears before pointer-events are restored.
  useEffect(() => {
    const page = document.querySelector('.shop-page');
    if (!page) return;
    let timer = null;
    const onScroll = () => {
      page.classList.add('shop-is-scrolling');
      clearTimeout(timer);
      timer = setTimeout(() => page.classList.remove('shop-is-scrolling'), 500);
    };
    // Listen on both window and document to catch all scroll events
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('scroll', onScroll, { capture: true });
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => () => {
    if (catalogScrollFrame.current) cancelAnimationFrame(catalogScrollFrame.current);
  }, []);

  useEffect(() => {
    const syncFromUrl = () => {
      if (typeof window === 'undefined') return;
      const params = new URLSearchParams(window.location.search);
      const catParam = params.get('category');
      const subParam = params.get('subcategory');
      const query = params.get('q') || '';
      const sortParam = params.get('sort') || 'featured';
      const csv = (key) => [...new Set(String(params.get(key) || '').split(',').map((value) => value.trim()).filter(Boolean))];

      if (query) {
        setSearch(query);
      } else {
        setSearch('');
      }
      if (['featured', 'newest', 'price-asc', 'price-desc', 'name'].includes(sortParam)) {
        setSortBy(sortParam);
      }
      setSelectedSubcategories(csv('filter_category'));
      setSelectedBrands(csv('brand'));
      setSelectedTypes(csv('type'));
      setSelectedThicknesses(csv('thickness'));
      setSelectedSizes(csv('size'));
      setSelectedColors(csv('color'));
      setSelectedMaterials(csv('material'));
      setSelectedGrades(csv('grade'));
      setSelectedPackSizes(csv('pack_size'));
      setSelectedPriceRanges(csv('priceRange'));

      if (catParam || subParam) {
        const resolved = resolveParentAndSubFromParam(catParam, subParam, categories);
        setSelectedParentNav(resolved.parentLabel);
        setSelectedSubNav(resolved.subLabel);
        if (resolved.subLabel) {
          const found = findCategoryByLabel(resolved.subLabel, categories);
          if (found) setActiveCategory(found.id);
        } else if (resolved.parentLabel) {
          const found = findCategoryByLabel(resolved.parentLabel, categories);
          if (found) setActiveCategory(found.id);
        }
      } else {
        setSelectedParentNav(null);
        setSelectedSubNav(null);
        setActiveCategory('all');
      }
      filtersUrlReadyRef.current = true;
    };

    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, [categories]);

  const searchTerm = debouncedSearch.toLowerCase();
  const hasAttributeFilters = selectedSubcategories.length > 0
    || selectedBrands.length > 0
    || selectedThicknesses.length > 0
    || selectedSizes.length > 0
    || selectedTypes.length > 0
    || selectedColors.length > 0
    || selectedMaterials.length > 0
    || selectedGrades.length > 0
    || selectedPackSizes.length > 0
    || selectedPriceRanges.length > 0;

  const listingEnabled = Boolean(
    searchTerm
    || selectedSubNav
    || (selectedParentNav && selectedParentNav !== "all")
    || activeCategory !== "all"
    || hasAttributeFilters,
  );

  const catalogueFilters = useMemo(() => {
    const params = {
      sort: sortBy,
      q: searchTerm || undefined,
      brand: selectedBrands,
      type: selectedTypes,
      thickness: selectedThicknesses,
      size: selectedSizes,
      color: selectedColors,
      material: selectedMaterials,
      grade: selectedGrades,
      pack_size: selectedPackSizes,
      priceRange: selectedPriceRanges,
    };

    // A level-3 page (for example Building Materials > Cement) owns a
    // mandatory base scope.  Facet selections must refine that scope, never
    // replace it.  Keep the readable subcategory parameter as well as the
    // parent id so older deployed API versions also fail closed.
    if (selectedSubNav) {
      params.parent = selectedParentNav || undefined;
      const parentCategory = findCategoryByLabel(selectedParentNav, categories);
      params.parent_category_id = parentCategory?.id || undefined;
      params.subcategory = selectedSubNav;
      if (selectedSubcategories.length > 0) {
        params.filter_subcategory = selectedSubcategories;
      }
    } else if (selectedSubcategories.length > 0) {
      params.parent = selectedParentNav || undefined;
      const parentCategory = findCategoryByLabel(selectedParentNav, categories);
      params.parent_category_id = parentCategory?.id || undefined;
      params.children = selectedSubcategories;
    } else if (selectedParentNav && selectedParentNav !== "all") {
      const children = getSubcategoriesForParent(selectedParentNav, categories, [])
        .map((entry) => entry.name)
        .filter(Boolean);
      params.parent = selectedParentNav;
      const parentCategory = findCategoryByLabel(selectedParentNav, categories);
      params.parent_category_id = parentCategory?.id || undefined;
      if (children.length) params.children = children;
    } else if (activeCategory !== "all") {
      const cat = categories.find((entry) => String(entry.id) === String(activeCategory));
      if (cat?.id) params.category_id = cat.id;
    }

    return params;
  }, [
    activeCategory,
    categories,
    searchTerm,
    selectedBrands,
    selectedColors,
    selectedGrades,
    selectedMaterials,
    selectedPackSizes,
    selectedParentNav,
    selectedPriceRanges,
    selectedSizes,
    selectedSubNav,
    selectedSubcategories,
    selectedThicknesses,
    selectedTypes,
    sortBy,
  ]);

  const {
    products: pagedProducts,
    pagination,
    facets,
    loading: productsLoading,
    loadingMore,
    isRefreshing: productsRefreshing,
    error: productsError,
    loadMore,
    reload: reloadProducts,
  } = useShopCatalogue({
    categories,
    // Mobile owns its own catalogue fetches — avoid duplicate desktop+mobile requests.
    enabled: listingEnabled && isMobileViewport === false,
    pageSize: PRODUCTS_PER_BATCH,
    filters: catalogueFilters,
  });

  const homepageMode = !listingEnabled;
  const { deals, featured, arrivals, loading: sectionsLoading, error: sectionsError } = useShopSections(
    categories,
    homepageMode && !loading && isMobileViewport === false,
  );
  const groupedDeals = useMemo(() => groupShopProductsByName(deals), [deals]);
  const groupedFeatured = useMemo(() => groupShopProductsByName(featured), [featured]);
  const groupedArrivals = useMemo(() => groupShopProductsByName(arrivals), [arrivals]);

  // Server-paginated catalogue — no full client-side rebuild of every product.
  const catalog = pagedProducts;
  const visible = catalog;
  const renderedProducts = catalog;
  const remainingProducts = Math.max(0, (pagination.total || 0) - renderedProducts.length);
  const closeVariantOptions = useCallback(() => {
    variantRequestRef.current?.abort();
    setVariantProduct(null);
    setVariantOptions([]);
    setVariantError('');
  }, []);
  const loadVariantOptions = useCallback(async (product) => {
    if (!product) return;
    variantRequestRef.current?.abort();
    const controller = new AbortController();
    variantRequestRef.current = controller;
    setVariantLoading(true);
    setVariantError('');
    if (Array.isArray(product.listing_options)) {
      setVariantOptions(product.listing_options);
      try {
        const params = new URLSearchParams({
          search: product.name || '',
          category: product.category?.name || '',
          page: '1',
          limit: '48',
          fresh: '1',
        });
        const firstResponse = await fetch(`/api/shop-material-options?${params}`, { signal: controller.signal, cache: 'no-store' });
        const firstData = await firstResponse.json();
        if (!firstResponse.ok || !firstData?.success) throw new Error(firstData?.error || 'Could not load product options');
        const pageCount = Math.min(10, Number(firstData.data?.pagination?.totalPages) || 1);
        const otherPages = await Promise.all(Array.from({ length: pageCount - 1 }, async (_, index) => {
          const nextParams = new URLSearchParams(params);
          nextParams.set('page', String(index + 2));
          const response = await fetch(`/api/shop-material-options?${nextParams}`, { signal: controller.signal, cache: 'no-store' });
          const data = await response.json();
          if (!response.ok || !data?.success) throw new Error(data?.error || 'Could not load product options');
          return data.data?.products || [];
        }));
        const categoryName = String(product.category?.name || '').trim().toLowerCase();
        const productName = String(product.name || '').trim().toLowerCase().replace(/\s+/g, ' ');
        const matches = [firstData.data?.products || [], ...otherPages]
          .flat()
          .filter((entry) => String(entry.name || '').trim().toLowerCase().replace(/\s+/g, ' ') === productName
            && String(entry.category || '').trim().toLowerCase() === categoryName)
          .map((entry) => toStorefrontProduct(entry, categories))
          .filter(Boolean);
        if (matches.length > 1) {
          matches.sort((a, b) => (Number(a.price) || Infinity) - (Number(b.price) || Infinity));
          setVariantOptions(matches.map((entry, index) => ({ ...entry, option_label: `Option ${index + 1}` })));
        }
      } catch {
        // Keep the options already loaded with the grouped homepage card.
      } finally {
        if (!controller.signal.aborted) setVariantLoading(false);
      }
      return;
    }
    try {
      const query = new URLSearchParams();
      for (const key of ['type', 'thickness', 'size', 'color', 'material', 'grade', 'pack_size', 'priceRange']) {
        const value = catalogueFilters[key];
        if (Array.isArray(value) && value.length) query.set(key, value.join(','));
      }
      const id = product.product_id || String(product.id).replace(/^supplier-/, '');
      const response = await fetch(`/api/shop-products/${encodeURIComponent(id)}/variants?${query}`, { signal: controller.signal, cache: 'no-store' });
      const data = await response.json();
      if (!response.ok || !data?.success) throw new Error(data?.error || 'Could not load product options');
      setVariantOptions(Array.isArray(data.data?.variants) ? data.data.variants : []);
    } catch (error) {
      if (error?.name !== 'AbortError') setVariantError(error?.message || 'Could not load product options');
    } finally {
      if (!controller.signal.aborted) setVariantLoading(false);
    }
  }, [catalogueFilters, categories]);
  const openVariantOptions = useCallback((product, event) => {
    variantReturnFocusRef.current = event?.currentTarget || document.activeElement;
    setVariantProduct(product);
    setVariantOptions([]);
    loadVariantOptions(product);
  }, [loadVariantOptions]);
  const loadMoreProducts = useCallback(() => {
    loadMore();
  }, [loadMore]);

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node || remainingProducts <= 0) return undefined;
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadMoreProducts();
      },
      { rootMargin: "240px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [loadMoreProducts, remainingProducts, renderedProducts.length]);

  // Preserve scroll + filter URL when leaving for product detail, restore on return.
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    try {
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
      const raw = sessionStorage.getItem('MTBOSS-shop-scroll');
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved?.path === window.location.pathname + window.location.search && Number.isFinite(saved.y)) {
          requestAnimationFrame(() => window.scrollTo(0, saved.y));
        }
        sessionStorage.removeItem('MTBOSS-shop-scroll');
      }
    } catch { /* ignore */ }

    const persistScroll = () => {
      try {
        sessionStorage.setItem('MTBOSS-shop-scroll', JSON.stringify({
          path: window.location.pathname + window.location.search,
          y: window.scrollY || 0,
        }));
      } catch { /* ignore */ }
    };
    window.addEventListener('pagehide', persistScroll);
    return () => window.removeEventListener('pagehide', persistScroll);
  }, []);

  const dedupeProducts = (list) => {
    const seen = new Set();
    return list.filter((p) => {
      const k = p?.product_id ? `supplier-${p.product_id}` : p?.id;
      if (!k || seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  };

  const goToAllCategories = ({ noScroll = false } = {}) => {
    setSelectedParentNav(null);
    setSelectedSubNav(null);
    setSelectedSubNavMembers(null);
    setIsAllCategoryFlow(false);
    setActiveCategory('all');
    setSearch('');
    resetAttributeFilters();
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('category');
      url.searchParams.delete('subcategory');
      url.searchParams.delete('q');
      window.history.pushState({}, '', url);
      if (!noScroll) window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleExploreParentCategory = (parent, { noScroll = false, fromAllCategories = false } = {}) => {
    const pLabel = typeof parent === 'object' ? parent.nav_label || parent.name || parent.label : parent;
    const parentDef = mainCategories.find((m) => namesMatch(m.label, pLabel) || m.id === parent?.id);
    const initialSubcategory = fromAllCategories
      ? getSubcategoriesForParent(parentDef || (typeof parent === 'object' ? parent : pLabel), categories, catalog)[0]
      : null;
    setIsAllCategoryFlow(Boolean(fromAllCategories));

    if (parentDef?.isDirect) {
      setSelectedParentNav(parentDef.label);
      setSelectedSubNav(parentDef.label);
      setSelectedSubNavMembers(null);
      setSearch('');
      resetAttributeFilters();
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.set('category', parentDef.label);
        url.searchParams.delete('subcategory');
        url.searchParams.delete('q');
        window.history.pushState({}, '', url);
      }
    } else {
      setSelectedParentNav(parentDef?.label || pLabel);
      setSelectedSubNav(initialSubcategory?.name || null);
      setSelectedSubNavMembers(initialSubcategory?.memberSubcategories || null);
      setSearch('');
      resetAttributeFilters();
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.set('category', parentDef?.label || pLabel);
        if (initialSubcategory?.name) url.searchParams.set('subcategory', initialSubcategory.name);
        else url.searchParams.delete('subcategory');
        url.searchParams.delete('q');
        window.history.pushState({}, '', url);
      }
    }
    if (typeof window !== 'undefined') {
      if (!noScroll) window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectSubcategory = (subLabel, parentLabel = null, { noScroll = false, subcategoryMembers = null, preserveAllCategoryFlow = false } = {}) => {
    const parent = parentLabel || selectedParentNav;
    setSelectedParentNav(parent);
    setSelectedSubNav(subLabel);
    setSelectedSubNavMembers(Array.isArray(subcategoryMembers) && subcategoryMembers.length ? subcategoryMembers : null);
    if (!preserveAllCategoryFlow) setIsAllCategoryFlow(false);
    setSearch('');
    resetAttributeFilters();
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (parent) url.searchParams.set('category', parent);
      if (subLabel) url.searchParams.set('subcategory', subLabel);
      url.searchParams.delete('q');
      window.history.pushState({}, '', url);
      if (!noScroll) window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const availableAttributes = useMemo(
    () => collectUniqueAttributes(catalog),
    [catalog],
  );

  const hasActiveAttributeFilters = hasAttributeFilters;
  const baseHierarchyProducts = catalog;

  const facetOptions = (serverList, selected, fallbackValues, countFromLoaded) => {
    if (Array.isArray(serverList) && serverList.length) {
      return mergeSelectedFacetOptions(serverList, selected);
    }
    const fallback = (fallbackValues || []).map((value) => ({
      label: value,
      value,
      count: countFromLoaded ? countFromLoaded(value) : undefined,
    }));
    return mergeSelectedFacetOptions(fallback, selected);
  };

  const popoverCategoryOptions = useMemo(() => {
    if (parentSubcategories.length > 0) {
      return mergeSelectedFacetOptions(
        parentSubcategories.map((sub) => ({
          label: sub.name,
          value: sub.name,
          count: sub.count || undefined,
        })),
        selectedSubcategories,
      );
    }
    if (facets?.categories?.length) {
      return mergeSelectedFacetOptions(facets.categories, selectedSubcategories);
    }
    return mergeSelectedFacetOptions(
      mainCategories.map((cat) => ({ label: cat.label, value: cat.label })),
      selectedSubcategories,
    );
  }, [parentSubcategories, mainCategories, facets, selectedSubcategories]);

  const popoverBrandOptions = useMemo(
    () => facetOptions(
      facets?.brands,
      selectedBrands,
      [...new Set(baseHierarchyProducts.map((p) => p.brand).filter(Boolean))].sort(),
      (b) => baseHierarchyProducts.filter((p) => p.brand === b).length,
    ),
    [baseHierarchyProducts, facets, selectedBrands],
  );

  const popoverTypeOptions = useMemo(
    () => facetOptions(facets?.types, selectedTypes, availableAttributes.types, (t) => baseHierarchyProducts.filter((p) => matchesAttribute(p, 'type', t)).length),
    [availableAttributes.types, baseHierarchyProducts, facets, selectedTypes],
  );

  const popoverGradeOptions = useMemo(
    () => facetOptions(facets?.grades, selectedGrades, availableAttributes.grades, (g) => baseHierarchyProducts.filter((p) => matchesAttribute(p, 'grade', g)).length),
    [availableAttributes.grades, baseHierarchyProducts, facets, selectedGrades],
  );

  const popoverPackSizeOptions = useMemo(
    () => facetOptions(facets?.packSizes, selectedPackSizes, availableAttributes.packSizes, (ps) => baseHierarchyProducts.filter((p) => matchesAttribute(p, 'pack_size', ps)).length),
    [availableAttributes.packSizes, baseHierarchyProducts, facets, selectedPackSizes],
  );

  const popoverThicknessOptions = useMemo(
    () => facetOptions(facets?.thicknesses, selectedThicknesses, availableAttributes.thicknesses, (th) => baseHierarchyProducts.filter((p) => matchesAttribute(p, 'thickness', th)).length),
    [availableAttributes.thicknesses, baseHierarchyProducts, facets, selectedThicknesses],
  );

  const popoverSizeOptions = useMemo(
    () => facetOptions(facets?.sizes, selectedSizes, availableAttributes.sizes, (sz) => baseHierarchyProducts.filter((p) => matchesAttribute(p, 'size', sz)).length),
    [availableAttributes.sizes, baseHierarchyProducts, facets, selectedSizes],
  );

  const popoverColorOptions = useMemo(
    () => facetOptions(facets?.colors, selectedColors, availableAttributes.colors, (c) => baseHierarchyProducts.filter((p) => matchesAttribute(p, 'color', c)).length),
    [availableAttributes.colors, baseHierarchyProducts, facets, selectedColors],
  );

  const popoverMaterialOptions = useMemo(
    () => facetOptions(facets?.materials, selectedMaterials, availableAttributes.materials, (m) => baseHierarchyProducts.filter((p) => matchesAttribute(p, 'material', m)).length),
    [availableAttributes.materials, baseHierarchyProducts, facets, selectedMaterials],
  );

  const popoverPriceOptions = useMemo(
    () => mergeSelectedFacetOptions(
      facets?.priceRanges?.length
        ? facets.priceRanges
        : [
          { label: 'Under ₹500', value: 'under-500' },
          { label: '₹500 - ₹1,000', value: '500-1000' },
          { label: '₹1,000 - ₹5,000', value: '1000-5000' },
          { label: 'Above ₹5,000', value: 'above-5000' },
        ],
      selectedPriceRanges,
    ),
    [facets, selectedPriceRanges],
  );

  const cartCount = useMemo(() => {
    if (!Array.isArray(cart) || cart.length === 0) return 0;
    const uniqueCategories = new Set();
    cart.forEach((item) => {
      const p = item?.product || {};
      const cat = p.category;
      let name = '';
      if (typeof cat === 'object' && cat !== null) {
        name = cat.name || cat.title || String(cat.id || '');
      } else if (typeof cat === 'string') {
        name = cat;
      }
      if (!name) name = p.category_name || p.categoryName || '';
      const key = (name || p.name || String(p.id || '')).trim().toLowerCase();
      if (key) uniqueCategories.add(key);
    });
    return uniqueCategories.size;
  }, [cart]);
  const pricedTotal = cart.reduce((sum, item) => sum + unitPrice(item.product, item.quantity) * item.quantity, 0);
  const hasUnpricedItems = cart.some((item) => !(Number(item.product.price) > 0));

  const toggleCart = () => {
    if (cartOpen) {
      setCartOpen(false);
      return;
    }
    const headerBottom = document.querySelector(".site-navbar")?.getBoundingClientRect().bottom || 0;
    setCartOverlayTop(Math.max(0, Math.ceil(headerBottom)));
    setCartOpen(true);
  };

  const chooseCategory = (id, options = {}) => {
    const nextSearch = typeof options.search === "string" ? options.search : "";
    const parentCategory = options.parentCategory || null;
    const subcategory = options.subcategory || null;
    const exploreParent = Boolean(options.exploreParent);

    if (id === 'all' && !parentCategory && !nextSearch) {
      goToAllCategories();
      return;
    }

    if (exploreParent && parentCategory) {
      handleExploreParentCategory(options.parentCategoryRecord || parentCategory, { fromAllCategories: options.fromAllCategories });
      return;
    }

    if (parentCategory && subcategory) {
      handleSelectSubcategory(subcategory, parentCategory, { subcategoryMembers: options.subcategoryMembers });
      return;
    }

    if (nextSearch && parentCategory) {
      handleSelectSubcategory(nextSearch, parentCategory);
      return;
    }

    setActiveCategory(id);
    resetAttributeFilters();
    setSearch(nextSearch);
    const selected = categories.find((category) => String(category.id) === String(id));
    if (selected) {
      const resolved = resolveParentAndSubFromParam(selected.name, null, categories);
      setSelectedParentNav(resolved.parentLabel);
      setSelectedSubNav(resolved.subLabel);
    }
    const url = new URL(window.location.href);
    if (selected) url.searchParams.set('category', selected.name);
    else url.searchParams.delete('category');
    if (nextSearch) url.searchParams.set('q', nextSearch);
    else url.searchParams.delete('q');
    window.history.replaceState(window.history.state, '', url);
    if (typeof window !== 'undefined') {
      if (!options.noScroll) window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  };

  return (
    <div className={`shop-page${cartOpen ? ' store-cart-is-open' : ''}`}>
      {/* Mobile Quick-Commerce View (viewport <= 768px) */}
      {isMobileViewport === true && <div className="storefront-mobile">
        <MobileStorefront
          categories={categories}
          mainCategories={mobileShopCategories}
          products={homepageMode ? [...deals, ...arrivals] : catalog}
          catalog={homepageMode ? [...deals, ...arrivals] : catalog}
          content={content}
          loading={loading || (listingEnabled && productsLoading)}
          selectedCity={selectedCity}
          cart={cart}
          onAdd={onAdd}
          onChangeQty={onChangeQty}
          onOptions={openVariantOptions}
          onQuote={onQuote}
          onBuy={onBuy}
          shippingSettings={shippingSettings}
          promotions={promotions}
        />
      </div>}
      {variantProduct && (
        <VariantOptionsModal
          product={variantProduct}
          variants={variantOptions}
          loading={variantLoading}
          error={variantError}
          cart={cart}
          onRetry={() => loadVariantOptions(variantProduct)}
          onAdd={onAdd}
          onChangeQty={onChangeQty}
          onClose={closeVariantOptions}
          returnFocusRef={variantReturnFocusRef}
        />
      )}

      {/* Desktop Storefront View (viewport > 768px) */}
      {isMobileViewport === false && <div className="storefront-desktop">
        <ShopCategoryNav
          categories={categories}
          mainCategories={mainCategories}
          products={homepageMode ? arrivals : catalog}
          activeCategory={activeCategory}
          activeSearch={search}
          activeParentCategory={selectedParentNav}
          activeSubcategory={selectedSubNav}
          onSelectCategory={chooseCategory}
        />

        <main className="store-main">
          {/* Breadcrumb Navigation (3-Level Flow) */}
          <div className="store-breadcrumb">
            <Link href="/">{t("home")}</Link>
            <span>/</span>
            {!selectedParentNav && !selectedSubNav && !searchTerm && activeCategory === "all" ? (
              <strong>{t("shopMaterials")}</strong>
            ) : (
              <>
                <button type="button" className="store-breadcrumb-btn" onClick={goToAllCategories}>
                  {t("shopMaterials")}
                </button>
                {selectedParentNav && (
                  <>
                    <span>/</span>
                    {selectedSubNav ? (
                      <button
                        type="button"
                        className="store-breadcrumb-btn"
                        onClick={() => handleExploreParentCategory(currentParentCategory || selectedParentNav)}
                      >
                        {currentParentCategory?.label || selectedParentNav}
                      </button>
                    ) : (
                      <strong className="store-breadcrumb-btn is-current">
                        {currentParentCategory?.label || selectedParentNav}
                      </strong>
                    )}
                  </>
                )}
                {selectedSubNav && (
                  <>
                    <span>/</span>
                    <strong className="store-breadcrumb-btn is-current">
                      {selectedSubNav}
                    </strong>
                  </>
                )}
                {searchTerm && !selectedSubNav && (
                  <>
                    <span>/</span>
                    <strong className="store-breadcrumb-btn is-current">
                      Search: “{search}”
                    </strong>
                  </>
                )}
              </>
            )}
          </div>

          {homepageMode && (
            <>
              {/* Hero banner and value props belong only to the unfiltered Shop Now home. */}
              <ShopHeroSlider
                banners={content?.hero_banners}
                content={content}
                goToAllCategories={goToAllCategories}
              />

              <div className="store-hero-value-props" aria-label="Store highlights">
                <div className="store-value-badge">
                  <Truck size={22} style={{ color: "var(--brand-blue, #0077c8)", flexShrink: 0 }} />
                  <span>{t("siteDelivery")}</span>
                </div>
                <div className="store-value-badge">
                  <ShieldCheck size={22} style={{ color: "#16a34a", flexShrink: 0 }} />
                  <span>{t("verifiedSuppliers")}</span>
                </div>
                <div className="store-value-badge">
                  <CheckCircle2 size={22} style={{ color: "#d97706", flexShrink: 0 }} />
                  <span>{t("payOnDelivery")}</span>
                </div>
                <div className="store-value-badge">
                  <Percent size={22} style={{ color: "var(--brand-blue, #0077c8)", flexShrink: 0 }} />
                  <span>{t("cashback")}</span>
                </div>
              </div>
            </>
          )}

          {!selectedParentNav && !selectedSubNav && !searchTerm && activeCategory === "all" ? (
            /* ── LEVEL 1: HOMEPAGE OVERVIEW (Navbar Main Categories Grid) ── */
            <>
              <section className="store-section" aria-labelledby="store-categories-heading">
                <div className="store-section-heading">
                  <div>
                    <span className="store-section-kicker">{language === "HI" ? "खरीदारी शुरू करें" : "START SHOPPING"}</span>
                    <h2 id="store-categories-heading">{content.categories_heading || t("shopByCategory")}</h2>
                  </div>
                  <span className="store-section-note">{language === "HI" ? "उपश्रेणियां देखने के लिए श्रेणी चुनें" : "Pick a category to explore subcategories"}</span>
                </div>

                {loading ? (
                  <div className="store-loading">Loading categories...</div>
                ) : allAdminCategoryCards.length ? (
                  <div className="store-category-grid">
                    {allAdminCategoryCards.map((mainCat) => {
                      const { tone, Icon } = categoryStyle(mainCat.label || mainCat.name);
                      const subcategoryCount = getSubcategoriesForParent(mainCat, categories, products).length;
                      // Use the same admin-managed cover image as the mobile
                      // storefront. Older records may fall back to images[0].
                      const catImgs = mainCat.image
                        ? [mainCat.image]
                        : (mainCat.images && mainCat.images.length > 0 ? [mainCat.images[0]] : []);
                      return (
                        <button
                          type="button"
                          key={mainCat.id}
                          className={`store-category store-category-${tone}`}
                          onClick={() => handleExploreParentCategory(mainCat)}
                        >
                          <span className="store-category-art" style={{ position: 'relative', display: 'block', overflow: 'hidden' }}>
                            {catImgs.length > 0 ? (
                              <AutoSwipeGallery images={catImgs} alt={mainCat.label} delay={3000} />
                            ) : (
                              <Icon size={37} strokeWidth={1.5} />
                            )}
                          </span>
                          <strong>{localizeShopText(language, mainCat.label || mainCat.name).toUpperCase()}</strong>
                          <span className="store-category-subcount">
                            {subcategoryCount} {subcategoryCount === 1 ? "subcategory" : "subcategories"}
                          </span>
                          <span className="store-category-cta">Explore Now <ArrowRight size={14} /></span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="store-empty">Categories are being added. Please check back soon.</div>
                )}
              </section>

              {groupedDeals.length > 0 && (
                <section className="store-section" aria-labelledby="store-deals-heading">
                  <div className="store-section-heading">
                    <div>
                      <span className="store-section-kicker">{language === "HI" ? "वर्तमान ऑफर" : "CURRENT OFFERS"}</span>
                      <h2 id="store-deals-heading">{language === "HI" ? t("dealsOnMaterials") : content.deals_heading}</h2>
                    </div>
                    <Link href="/ShopNow/deals" className="store-section-note store-view-more">View More →</Link>
                  </div>
                  <ProductCarousel
                    products={groupedDeals.slice(0, Math.floor(Math.min(groupedDeals.length, 8) / 4) * 4)}
                    sectionId="deals"
                    cart={cart}
                    canAdd={cart.length < 20}
                    onAdd={onAdd}
                    onChangeQty={onChangeQty}
                    onOptions={openVariantOptions}
                    onQuote={onQuote}
                    onBuy={onBuy}
                    selectedCity={selectedCity}
                    promotions={promotions}
                    shippingSettings={shippingSettings}
                    grid
                    singleAction
                  />
                </section>
              )}

              {groupedFeatured.length > 0 && (
                <section className="store-section" aria-labelledby="store-featured-products-heading">
                  <div className="store-section-heading">
                    <div>
                      <span className="store-section-kicker">HANDPICKED FOR YOU</span>
                      <h2 id="store-featured-products-heading">Featured Products</h2>
                    </div>
                    <Link href="/ShopNow/featured" className="store-section-note store-view-more">View More →</Link>
                  </div>
                  <ProductCarousel
                    products={groupedFeatured.slice(0, Math.floor(Math.min(groupedFeatured.length, 8) / 4) * 4)}
                    sectionId="featured-products"
                    cart={cart}
                    canAdd={cart.length < 20}
                    onAdd={onAdd}
                    onChangeQty={onChangeQty}
                    onOptions={openVariantOptions}
                    onQuote={onQuote}
                    onBuy={onBuy}
                    selectedCity={selectedCity}
                    promotions={promotions}
                    shippingSettings={shippingSettings}
                    grid
                    singleAction
                  />
                </section>
              )}

              {sectionsLoading && !deals.length && !featured.length && !arrivals.length && (
                <section className="store-section" aria-label="Loading product sections" aria-busy="true">
                  <div className="store-section-heading"><div><span className="store-section-kicker">SHOP NOW</span><h2>Loading products…</h2></div></div>
                  <div className="store-product-carousel" aria-hidden="true"><div className="store-product-carousel-track">{[1, 2, 3, 4].map((item) => <div className="store-product-carousel-item" key={item}><div className="store-product-card animate-pulse" style={{ minHeight: 300 }} /></div>)}</div></div>
                </section>
              )}
              {sectionsError && !featured.length && (
                <p className="store-empty" role="status">{sectionsError}</p>
              )}

              {groupedArrivals.length > 0 && (
                <section className="store-section" aria-labelledby="store-arrivals-heading">
                  <div className="store-section-heading">
                    <div>
                      <span className="store-section-kicker">{language === "HI" ? "अभी जोड़े गए" : "JUST ADDED"}</span>
                      <h2 id="store-arrivals-heading">{language === "HI" ? t("newArrivals") : content.arrivals_heading}</h2>
                    </div>
                    <Link href="/ShopNow/arrivals" className="store-section-note store-view-more">View More →</Link>
                  </div>
                  <ProductCarousel
                    products={groupedArrivals.slice(0, Math.floor(Math.min(groupedArrivals.length, 8) / 4) * 4)}
                    sectionId="arrivals"
                    cart={cart}
                    canAdd={cart.length < 20}
                    onAdd={onAdd}
                    onChangeQty={onChangeQty}
                    onOptions={openVariantOptions}
                    onQuote={onQuote}
                    onBuy={onBuy}
                    selectedCity={selectedCity}
                    promotions={promotions}
                    shippingSettings={shippingSettings}
                    grid
                    singleAction
                  />
                </section>
              )}

              
            </>
          ) : selectedParentNav && !selectedSubNav && !searchTerm ? (
            /* ── LEVEL 2: SUBCATEGORIES FLOW (When Main Category Explored) ── */
            <section className="store-section store-subcategories-section" aria-labelledby="store-subcategories-heading" style={{ marginTop: 0, paddingTop: 10 }}>
              <div style={{ marginBottom: 16 }}>
                <button
                  type="button"
                  onClick={goToAllCategories}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: '13px',
                    fontWeight: '700',
                    color: 'var(--brand-blue, #0077c8)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 0
                  }}
                >
                  <ArrowLeft size={16} /> Back to all categories
                </button>
              </div>

              <div className="store-section-heading">
                <div>
                  <span className="store-section-kicker">EXPLORE {currentParentCategory?.label?.toUpperCase()}</span>
                  <h2 id="store-subcategories-heading">{currentParentCategory?.label} Subcategories</h2>
                </div>
                <span className="store-section-note">Pick a subcategory to see materials</span>
              </div>

              {parentSubcategories.length > 0 ? (
                <div className="store-category-grid">
                  {parentSubcategories.map((sub) => {
                    const { tone, Icon } = categoryStyle(sub.name);
                    const subImgs = sub.images && sub.images.length > 0 ? sub.images : (sub.image ? [sub.image] : []);
                    return (
                      <button
                        type="button"
                        key={sub.name}
                        className={`store-category store-category-${tone}`}
                        onClick={() => handleSelectSubcategory(sub.name, currentParentCategory?.label, { subcategoryMembers: sub.memberSubcategories })}
                      >
                        <span className="store-category-art" style={{ position: 'relative', display: 'block', overflow: 'hidden' }}>
                          {subImgs.length > 0 ? (
                            <AutoSwipeGallery images={subImgs} alt={sub.name} delay={3000} />
                          ) : (
                            <Icon size={37} strokeWidth={1.5} />
                          )}
                        </span>
                        <strong>{sub.name.toUpperCase()}</strong>
                        <span>Explore Products <ArrowRight size={13} /></span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="store-empty">Subcategories are being added. You can browse all materials below.</div>
              )}

              {/* All products under this parent category */}
              <div className="store-homerun-header" style={{ marginTop: 36, paddingTop: 24, borderTop: '1px solid #e2e8f0' }}>
                <h3 className="store-homerun-title" style={{ fontSize: '22px', fontWeight: 800 }}>
                  All {currentParentCategory?.label} Materials
                </h3>
                {/* HomeRun Popover Filter Bar (Image 1 Exact Match) */}
                <div className="homerun-filter-bar-container">
                  <div className="homerun-filter-bar-left">
                    <span className="homerun-filter-bar-label">Filter:</span>

                    {/* Category Popover */}
                    <FilterPopover
                      label="Category"
                      options={popoverCategoryOptions}
                      selected={selectedSubcategories}
                      onToggle={(val) => toggleFilter(setSelectedSubcategories, val)}
                      onReset={() => setSelectedSubcategories([])}
                      isOpen={openFilterMenu === 'lvl2_category'}
                      onOpen={() => setOpenFilterMenu('lvl2_category')}
                      onClose={() => setOpenFilterMenu(null)}
                    />

                    {/* Brand Popover */}
                    <FilterPopover
                      label="Brand"
                      options={popoverBrandOptions}
                      selected={selectedBrands}
                      onToggle={(val) => toggleFilter(setSelectedBrands, val)}
                      onReset={() => setSelectedBrands([])}
                      isOpen={openFilterMenu === 'lvl2_brand'}
                      onOpen={() => setOpenFilterMenu('lvl2_brand')}
                      onClose={() => setOpenFilterMenu(null)}
                    />

                    {/* Type Popover */}
                    <FilterPopover
                      label="Type"
                      options={popoverTypeOptions}
                      selected={selectedTypes}
                      onToggle={(val) => toggleFilter(setSelectedTypes, val)}
                      onReset={() => setSelectedTypes([])}
                      isOpen={openFilterMenu === 'lvl2_type'}
                      onOpen={() => setOpenFilterMenu('lvl2_type')}
                      onClose={() => setOpenFilterMenu(null)}
                    />

                    {/* Grade Popover */}
                    <FilterPopover
                      label="Grade"
                      options={popoverGradeOptions}
                      selected={selectedGrades}
                      onToggle={(val) => toggleFilter(setSelectedGrades, val)}
                      onReset={() => setSelectedGrades([])}
                      isOpen={openFilterMenu === 'lvl2_grade'}
                      onOpen={() => setOpenFilterMenu('lvl2_grade')}
                      onClose={() => setOpenFilterMenu(null)}
                    />

                    {/* Price Popover */}
                    <PriceSortPopover
                      selectedPriceRanges={selectedPriceRanges}
                      priceOptions={popoverPriceOptions}
                      onTogglePriceRange={(val) => toggleFilter(setSelectedPriceRanges, val)}
                      onResetPrice={() => setSelectedPriceRanges([])}
                      isOpen={openFilterMenu === 'lvl2_price'}
                      onOpen={() => setOpenFilterMenu('lvl2_price')}
                      onClose={() => setOpenFilterMenu(null)}
                    />

                    {/* Pack Size Popover */}
                    <FilterPopover
                      label="Pack Size"
                      options={popoverPackSizeOptions}
                      selected={selectedPackSizes}
                      onToggle={(val) => toggleFilter(setSelectedPackSizes, val)}
                      onReset={() => setSelectedPackSizes([])}
                      isOpen={openFilterMenu === 'lvl2_pack_size'}
                      onOpen={() => setOpenFilterMenu('lvl2_pack_size')}
                      onClose={() => setOpenFilterMenu(null)}
                    />

                    {/* Thickness Popover */}
                    <FilterPopover
                      label="Thickness"
                      options={popoverThicknessOptions}
                      selected={selectedThicknesses}
                      onToggle={(val) => toggleFilter(setSelectedThicknesses, val)}
                      onReset={() => setSelectedThicknesses([])}
                      isOpen={openFilterMenu === 'lvl2_thickness'}
                      onOpen={() => setOpenFilterMenu('lvl2_thickness')}
                      onClose={() => setOpenFilterMenu(null)}
                    />

                    {/* Size Popover */}
                    <FilterPopover
                      label="Size"
                      options={popoverSizeOptions}
                      selected={selectedSizes}
                      onToggle={(val) => toggleFilter(setSelectedSizes, val)}
                      onReset={() => setSelectedSizes([])}
                      isOpen={openFilterMenu === 'lvl2_size'}
                      onOpen={() => setOpenFilterMenu('lvl2_size')}
                      onClose={() => setOpenFilterMenu(null)}
                    />

                    {/* Color Popover */}
                    <FilterPopover
                      label="Colors"
                      options={popoverColorOptions}
                      selected={selectedColors}
                      onToggle={(val) => toggleFilter(setSelectedColors, val)}
                      onReset={() => setSelectedColors([])}
                      isOpen={openFilterMenu === 'lvl2_color'}
                      onOpen={() => setOpenFilterMenu('lvl2_color')}
                      onClose={() => setOpenFilterMenu(null)}
                    />

                    {/* Material Popover */}
                    <FilterPopover
                      label="Material"
                      options={popoverMaterialOptions}
                      selected={selectedMaterials}
                      onToggle={(val) => toggleFilter(setSelectedMaterials, val)}
                      onReset={() => setSelectedMaterials([])}
                      isOpen={openFilterMenu === 'lvl2_material'}
                      onOpen={() => setOpenFilterMenu('lvl2_material')}
                      onClose={() => setOpenFilterMenu(null)}
                    />

                    {/* Reset Button */}
                    {hasActiveAttributeFilters && (
                      <button
                        type="button"
                        className="homerun-filter-popover-reset"
                        onClick={resetAttributeFilters}
                        style={{ fontSize: '13.5px', marginLeft: 4 }}
                      >
                        Reset
                      </button>
                    )}
                  </div>

                  <div className="homerun-filter-bar-right">
                    <span className="homerun-filter-product-count">
                      {pagination.total || visible.length} {(pagination.total || visible.length) === 1 ? 'product' : 'products'}
                    </span>
                    <div className="homerun-filter-sort-wrap">
                      <span>Sort by:</span>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="store-homerun-sort-select"
                        aria-label="Sort by"
                        style={{
                          border: 'none',
                          background: 'transparent',
                          padding: '0 20px 0 4px',
                          fontWeight: '600',
                          color: '#1f2937',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="featured">Relevance</option>
                        <option value="newest">Newest</option>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                        <option value="name">Name: A to Z</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {hasActiveAttributeFilters && (
                <div className="store-active-filters" aria-label="Active filters">
                  {[
                    ...selectedSubcategories.map((value) => ({ key: `sub-${value}`, label: value, clear: () => toggleFilter(setSelectedSubcategories, value) })),
                    ...selectedBrands.map((value) => ({ key: `brand-${value}`, label: value, clear: () => toggleFilter(setSelectedBrands, value) })),
                    ...selectedPriceRanges.map((value) => ({ key: `price-${value}`, label: value, clear: () => toggleFilter(setSelectedPriceRanges, value) })),
                  ].map((chip) => (
                    <button key={chip.key} type="button" className="store-filter-chip" onClick={chip.clear}>
                      {chip.label} <X size={12} />
                    </button>
                  ))}
                  <button type="button" className="store-filter-chip-clear" onClick={resetAttributeFilters}>Clear all</button>
                </div>
              )}

              <div className="store-listing-status" aria-live="polite">
                {productsRefreshing ? 'Updating results…' : loadingMore ? 'Loading more products…' : ''}
              </div>
              {productsLoading && !renderedProducts.length ? (
                <div className="store-product-grid" aria-busy="true" aria-label="Loading products">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <div key={`skel-${index}`} className="store-product-skeleton" aria-hidden="true" />
                  ))}
                </div>
              ) : productsError && !renderedProducts.length ? (
                <div className="store-empty" role="alert">
                  <p>{productsError}</p>
                  <button type="button" className="store-load-more-btn" onClick={reloadProducts}>Retry</button>
                </div>
              ) : renderedProducts.length ? (
                <>
                <div className={`store-product-grid${productsRefreshing ? ' is-refreshing' : ''}`} aria-busy={productsRefreshing || loadingMore}>
                  {renderedProducts.map((product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      quantity={cartQuantityForProduct(cart, product)}
                      canAdd={cart.length < 20}
                      onAdd={onAdd}
                      onChangeQty={onChangeQty}
                      onOptions={openVariantOptions}
                      onQuote={onQuote}
                      onBuy={onBuy}
                      selectedCity={selectedCity}
                      promotions={promotions}
                      shippingSettings={shippingSettings}
                      priority={index < 4}
                    />
                  ))}
                </div>
                {remainingProducts > 0 && (
                  <div className="store-load-more-wrap" ref={loadMoreRef}>
                    <button
                      type="button"
                      className="store-load-more-btn"
                      onClick={loadMoreProducts}
                      disabled={loadingMore}
                      aria-busy={loadingMore}
                    >
                      {loadingMore ? 'Loading…' : `Load ${Math.min(PRODUCTS_PER_BATCH, remainingProducts)} more products`}
                    </button>
                    <span>{renderedProducts.length} of {pagination.total || renderedProducts.length} products shown</span>
                  </div>
                )}
                </>
              ) : (
                <div className="store-empty">
                  <p>No products found for the selected filters.</p>
                  <p style={{ marginTop: 6, fontSize: 13 }}>Try clearing filters or searching a different material name.</p>
                  {hasActiveAttributeFilters && (
                    <button type="button" className="store-load-more-btn" onClick={resetAttributeFilters} style={{ marginTop: 12 }}>
                      Clear filters
                    </button>
                  )}
                </div>
              )}
            </section>
          ) : (
            /* ── LEVEL 3: SUBCATEGORY PRODUCTS / SEARCH FLOW ── */
            <section className={`store-section store-catalog${isAllCategoryFlow ? ' store-catalog-with-sidebar' : ''}`} id="store-products" style={{ marginTop: 0, paddingTop: 10 }}>
              {currentParentCategory && (
                <div style={{ marginBottom: 14 }}>
                  <button
                    type="button"
                    onClick={() => handleExploreParentCategory(currentParentCategory)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: '13px',
                      fontWeight: '700',
                      color: 'var(--brand-blue, #0077c8)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 0
                    }}
                  >
                    <ArrowLeft size={16} /> Back to {currentParentCategory.label} Subcategories
                  </button>
                </div>
              )}

              {isAllCategoryFlow && currentParentCategory && parentSubcategories.length > 0 && (
                <aside className="store-subcategory-sidebar" aria-label={`${currentParentCategory.label} subcategories`}>
                  {parentSubcategories.map((sub) => (
                    <button
                      key={sub.name}
                      type="button"
                      className={namesMatch(sub.name, selectedSubNav) ? 'is-active' : ''}
                      onClick={() => handleSelectSubcategory(sub.name, currentParentCategory.label, { subcategoryMembers: sub.memberSubcategories, preserveAllCategoryFlow: true })}
                    >
                      {sub.image ? <img src={sub.image} alt="" /> : <span className="store-subcategory-sidebar-placeholder">•</span>}
                      <span>{sub.name}</span>
                    </button>
                  ))}
                </aside>
              )}

              <div className="store-homerun-header">
                {/* Heading */}
                <h1 className="store-homerun-title">
                  {searchTerm ? `Search: “${search}”` : (selectedSubNav || currentParentCategory?.label || activeCatObj?.name || 'Materials')}
                </h1>

                

                {/* HomeRun Popover Filter Bar (Image 1 Exact Match) */}
                <div className="homerun-filter-bar-container">
                  <div className="homerun-filter-bar-left">
                    <span className="homerun-filter-bar-label">Filter:</span>

                    {/* Category Popover */}
                    <FilterPopover
                      label="Category"
                      options={popoverCategoryOptions}
                      selected={selectedSubcategories}
                      onToggle={(val) => toggleFilter(setSelectedSubcategories, val)}
                      onReset={() => setSelectedSubcategories([])}
                      isOpen={openFilterMenu === 'category'}
                      onOpen={() => setOpenFilterMenu('category')}
                      onClose={() => setOpenFilterMenu(null)}
                    />

                    {/* Brand Popover */}
                    <FilterPopover
                      label="Brand"
                      options={popoverBrandOptions}
                      selected={selectedBrands}
                      onToggle={(val) => toggleFilter(setSelectedBrands, val)}
                      onReset={() => setSelectedBrands([])}
                      isOpen={openFilterMenu === 'brand'}
                      onOpen={() => setOpenFilterMenu('brand')}
                      onClose={() => setOpenFilterMenu(null)}
                    />

                    {/* Type Popover */}
                    <FilterPopover
                      label="Type"
                      options={popoverTypeOptions}
                      selected={selectedTypes}
                      onToggle={(val) => toggleFilter(setSelectedTypes, val)}
                      onReset={() => setSelectedTypes([])}
                      isOpen={openFilterMenu === 'type'}
                      onOpen={() => setOpenFilterMenu('type')}
                      onClose={() => setOpenFilterMenu(null)}
                    />

                    {/* Grade Popover */}
                    <FilterPopover
                      label="Grade"
                      options={popoverGradeOptions}
                      selected={selectedGrades}
                      onToggle={(val) => toggleFilter(setSelectedGrades, val)}
                      onReset={() => setSelectedGrades([])}
                      isOpen={openFilterMenu === 'grade'}
                      onOpen={() => setOpenFilterMenu('grade')}
                      onClose={() => setOpenFilterMenu(null)}
                    />

                    {/* Price Popover */}
                    <PriceSortPopover
                      selectedPriceRanges={selectedPriceRanges}
                      priceOptions={popoverPriceOptions}
                      onTogglePriceRange={(val) => toggleFilter(setSelectedPriceRanges, val)}
                      onResetPrice={() => setSelectedPriceRanges([])}
                      isOpen={openFilterMenu === 'price'}
                      onOpen={() => setOpenFilterMenu('price')}
                      onClose={() => setOpenFilterMenu(null)}
                    />

                    {/* Pack Size Popover */}
                    <FilterPopover
                      label="Pack Size"
                      options={popoverPackSizeOptions}
                      selected={selectedPackSizes}
                      onToggle={(val) => toggleFilter(setSelectedPackSizes, val)}
                      onReset={() => setSelectedPackSizes([])}
                      isOpen={openFilterMenu === 'pack_size'}
                      onOpen={() => setOpenFilterMenu('pack_size')}
                      onClose={() => setOpenFilterMenu(null)}
                    />

                    {/* Thickness Popover */}
                    <FilterPopover
                      label="Thickness"
                      options={popoverThicknessOptions}
                      selected={selectedThicknesses}
                      onToggle={(val) => toggleFilter(setSelectedThicknesses, val)}
                      onReset={() => setSelectedThicknesses([])}
                      isOpen={openFilterMenu === 'thickness'}
                      onOpen={() => setOpenFilterMenu('thickness')}
                      onClose={() => setOpenFilterMenu(null)}
                    />

                    {/* Size Popover */}
                    <FilterPopover
                      label="Size"
                      options={popoverSizeOptions}
                      selected={selectedSizes}
                      onToggle={(val) => toggleFilter(setSelectedSizes, val)}
                      onReset={() => setSelectedSizes([])}
                      isOpen={openFilterMenu === 'size'}
                      onOpen={() => setOpenFilterMenu('size')}
                      onClose={() => setOpenFilterMenu(null)}
                    />

                    {/* Color Popover */}
                    <FilterPopover
                      label="Colors"
                      options={popoverColorOptions}
                      selected={selectedColors}
                      onToggle={(val) => toggleFilter(setSelectedColors, val)}
                      onReset={() => setSelectedColors([])}
                      isOpen={openFilterMenu === 'color'}
                      onOpen={() => setOpenFilterMenu('color')}
                      onClose={() => setOpenFilterMenu(null)}
                    />

                    {/* Material Popover */}
                    <FilterPopover
                      label="Material"
                      options={popoverMaterialOptions}
                      selected={selectedMaterials}
                      onToggle={(val) => toggleFilter(setSelectedMaterials, val)}
                      onReset={() => setSelectedMaterials([])}
                      isOpen={openFilterMenu === 'material'}
                      onOpen={() => setOpenFilterMenu('material')}
                      onClose={() => setOpenFilterMenu(null)}
                    />

                    {/* Reset Button */}
                    {hasActiveAttributeFilters && (
                      <button
                        type="button"
                        className="homerun-filter-popover-reset"
                        onClick={resetAttributeFilters}
                        style={{ fontSize: '13.5px', marginLeft: 4 }}
                      >
                        Reset
                      </button>
                    )}
                  </div>

                  <div className="homerun-filter-bar-right">
                    <span className="homerun-filter-product-count">
                      {pagination.total || visible.length} {(pagination.total || visible.length) === 1 ? 'product' : 'products'}
                    </span>
                    <div className="homerun-filter-sort-wrap">
                      <span>Sort by:</span>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="store-homerun-sort-select"
                        aria-label="Sort by"
                        style={{
                          border: 'none',
                          background: 'transparent',
                          padding: '0 20px 0 4px',
                          fontWeight: '600',
                          color: '#1f2937',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="featured">Relevance</option>
                        <option value="newest">Newest</option>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                        <option value="name">Name: A to Z</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="store-listing-status" aria-live="polite">
                {productsRefreshing ? 'Updating results…' : loadingMore ? 'Loading more products…' : ''}
              </div>
              {productsLoading && !renderedProducts.length ? (
                <div className="store-product-grid" aria-busy="true" aria-label="Loading products">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <div key={`skel-sub-${index}`} className="store-product-skeleton" aria-hidden="true" />
                  ))}
                </div>
              ) : productsError && !renderedProducts.length ? (
                <div className="store-empty" role="alert">
                  <p>{productsError}</p>
                  <button type="button" className="store-load-more-btn" onClick={reloadProducts}>Retry</button>
                </div>
              ) : renderedProducts.length ? (
                <>
                <div className={`store-product-grid${productsRefreshing ? ' is-refreshing' : ''}`} aria-busy={productsRefreshing || loadingMore}>
                  {renderedProducts.map((product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      quantity={cartQuantityForProduct(cart, product)}
                      canAdd={cart.length < 20}
                      onAdd={onAdd}
                      onChangeQty={onChangeQty}
                      onOptions={openVariantOptions}
                      onQuote={onQuote}
                      onBuy={onBuy}
                      selectedCity={selectedCity}
                      promotions={promotions}
                      shippingSettings={shippingSettings}
                      priority={index < 4}
                    />
                  ))}
                </div>
                {remainingProducts > 0 && (
                  <div className="store-load-more-wrap" ref={loadMoreRef}>
                    <button
                      type="button"
                      className="store-load-more-btn"
                      onClick={loadMoreProducts}
                      disabled={loadingMore}
                      aria-busy={loadingMore}
                    >
                      {loadingMore ? 'Loading…' : `Load ${Math.min(PRODUCTS_PER_BATCH, remainingProducts)} more products`}
                    </button>
                    <span>{renderedProducts.length} of {pagination.total || renderedProducts.length} products shown</span>
                  </div>
                )}
                </>
              ) : (
                <div className="store-empty">
                  <p>No materials found for this search or filter.</p>
                  <p style={{ marginTop: 6, fontSize: 13 }}>Try a broader keyword, another subcategory, or clear filters.</p>
                  {(hasActiveAttributeFilters || searchTerm) && (
                    <button
                      type="button"
                      className="store-load-more-btn"
                      style={{ marginTop: 12 }}
                      onClick={() => {
                        resetAttributeFilters();
                        setSearch('');
                      }}
                    >
                      Clear search & filters
                    </button>
                  )}
                </div>
              )}
            </section>
          )}

        </main>

      </div>}
    </div>
  );
}
