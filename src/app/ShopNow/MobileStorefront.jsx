"use client";

import { memo, useState, useMemo, useRef, useEffect, lazy, Suspense } from "react";
import Link from "next/link";
import { useShopCatalogue, useShopSections } from "@/hooks/useShopCatalogue";
import { SHOP_LIST_DEFAULT_LIMIT } from "@/lib/shop-catalogue";
import { applyVariantToProduct, getCartLineKey } from "@/lib/shop-variants";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CreditCard,
  Droplet,
  Grid3X3,
  Hammer,
  Layers,
  Minus,
  Mountain,
  Package,
  PaintBucket,
  Plus,
  ShieldCheck,
  Truck,
  Wrench,
  Zap,
  Sparkles,
} from "lucide-react";
import { getProductImage, ShopImage, cloudinaryCardImageUrl, getLowestBulkPrice, getProductPromotions, formatPromoSpend } from "./Storefront";
import AutoSwipeGallery from "./AutoSwipeGallery";
import {
  CATEGORY_NAV_TREE,
  getMainCategories,
  getSubcategoriesForParent,
  namesMatch,
} from "./categoryNavTree";

// Below-the-fold / secondary panes — keep them out of the initial mobile parse.
const QuickServices = lazy(() => import("../components/home/QuickServices"));

function getCategoryIcon(name = "") {
  const val = name.toLowerCase();
  if (/cement|concrete/.test(val)) return Package;
  if (/steel|iron|tmt|rebar|metal|pipe/.test(val)) return Wrench;
  if (/sand|gravel|aggregate|barjri|bajri/.test(val)) return Mountain;
  if (/brick|block|aac/.test(val)) return Hammer;
  if (/paint|colour|primer/.test(val)) return PaintBucket;
  if (/tile|floor|marble|granite/.test(val)) return Grid3X3;
  if (/plumb|sanitary|tank/.test(val)) return Droplet;
  if (/timber|wood|plywood|lakdi|carpentry/.test(val)) return Layers;
  if (/electric|wire|cable|switch|mcb/.test(val)) return Zap;
  if (/hardware|furniture|hinges|lock/.test(val)) return ShieldCheck;
  if (/chemical|waterproof/.test(val)) return Package;
  if (/launch|arrival|new/.test(val)) return Sparkles;
  if (/building/.test(val)) return Mountain;
  return Package;
}

function getSubcategoriesForCategory(category) {
  if (!category) return ["All"];
  const list = [];
  if (Array.isArray(category.subcategories) && category.subcategories.length > 0) {
    category.subcategories.forEach((s) => {
      const name = typeof s === 'object' && s !== null ? s.name : s;
      if (name && !list.includes(name)) list.push(name);
    });
  }
  if (Array.isArray(category.types) && category.types.length > 0) {
    category.types.forEach((t) => {
      if (!list.includes(t)) list.push(t);
    });
  }
  if (list.length === 0) {
    const treeMatch = CATEGORY_NAV_TREE.find(
      (p) =>
        p.label.toLowerCase().includes(category.name.toLowerCase()) ||
        category.name.toLowerCase().includes(p.label.toLowerCase()) ||
        p.children.some((c) => c.toLowerCase() === category.name.toLowerCase())
    );
    if (treeMatch && Array.isArray(treeMatch.children)) {
      list.push(...treeMatch.children.slice(0, 6));
    }
  }
  if (list.length === 0) {
    list.push("Standard Grade", "Premium Grade", "Commercial");
  }
  return ["All", ...list];
}

function getProductDiscount(product) {
  const price = Number(product?.price);
  const compare = Number(product?.compare_at_price);
  if (compare > price && price > 0) {
    return Math.round(((compare - price) / compare) * 100);
  }
  if (Array.isArray(product?.bulk_pricing) && product.bulk_pricing.length > 0) {
    const lowest = Math.min(...product.bulk_pricing.map((b) => Number(b.price) || price));
    if (lowest < price && price > 0) {
      return Math.round(((price - lowest) / price) * 100);
    }
  }
  return 8; // fallback realistic bulk discount
}

export default function MobileStorefront({
  categories = [],
  mainCategories: mainCategoriesProp = [],
  products = [],
  catalog = [],
  content = {},
  loading = false,
  selectedCity = "",
  cart = [],
  onAdd,
  onChangeQty,
  onOptions,
  onQuote,
  onBuy,
  onDetails,
  shippingSettings = null,
  promotions = [],
}) {
  const urlParams = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
  const [mobileView, setMobileView] = useState(urlParams.has("category") ? "listing" : "home");
  const [activeCategoryId, setActiveCategoryId] = useState(urlParams.get("category"));
  const [activeSubcategory, setActiveSubcategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState(urlParams.get("q") || "");
  const [debouncedMobileSearch, setDebouncedMobileSearch] = useState("");
  const [activeFilterChip, setActiveFilterChip] = useState("All");
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [localShippingSettings, setLocalShippingSettings] = useState(shippingSettings);
  const [prevShippingSettings, setPrevShippingSettings] = useState(shippingSettings);
  if (shippingSettings !== prevShippingSettings) {
    setPrevShippingSettings(shippingSettings);
    if (shippingSettings) {
      setLocalShippingSettings(shippingSettings);
    }
  }

  const rightFeedRef = useRef(null);
  const activeCatBtnRef = useRef(null);
  const mobileLoadMoreRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedMobileSearch(searchQuery.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const loadShipping = () => {
      fetch("/api/shipping-settings")
        .then((r) => (r.ok && r.headers.get('content-type')?.includes('application/json') ? r.json() : null))
        .then((res) => {
          if (res?.success && res.data) setLocalShippingSettings(res.data);
        })
        .catch(console.error);
    };
    loadShipping();
    window.addEventListener("focus", loadShipping);
    window.addEventListener("shippingSettingsUpdated", loadShipping);
    return () => {
      window.removeEventListener("focus", loadShipping);
      window.removeEventListener("shippingSettingsUpdated", loadShipping);
    };
  }, []);

  const activeShipping = localShippingSettings || shippingSettings;
  const freeRule = activeShipping?.freeRule;
  const isFreeDeliveryActive = Boolean(freeRule?.is_active);
  const freeDeliveryMinOrder = freeRule?.min_order_value != null ? Number(freeRule.min_order_value) : 50000;

  useEffect(() => {
    const html = document.documentElement;
    const update = () => setIsDark(html.classList.contains("dark-mode"));
    update();
    const observer = new MutationObserver(update);
    observer.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const resolvedMainCategories = useMemo(() => {
    if (Array.isArray(mainCategoriesProp) && mainCategoriesProp.length > 0) {
      return mainCategoriesProp;
    }
    return getMainCategories(categories, products);
  }, [mainCategoriesProp, categories, products]);

  // Active Category object (Main Navbar Category)
  const activeCategory = useMemo(() => {
    if (!activeCategoryId && resolvedMainCategories.length > 0) return resolvedMainCategories[0];
    return resolvedMainCategories.find((c) => String(c.id) === String(activeCategoryId) || namesMatch(c.label || c.name, String(activeCategoryId)))
      || categories.find((c) => String(c.id) === String(activeCategoryId))
      || resolvedMainCategories[0] || null;
  }, [resolvedMainCategories, categories, activeCategoryId]);

  const displayedHomeCategories = useMemo(() => {
    return showAllCategories ? resolvedMainCategories : resolvedMainCategories.slice(0, 8);
  }, [resolvedMainCategories, showAllCategories]);

  useEffect(() => {
    if (mobileView === "listing") {
      activeCatBtnRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [activeCategoryId, mobileView]);

  // Subcategories for active category
  const parentSubcategories = useMemo(() => {
    if (!activeCategory) return [];
    return getSubcategoriesForParent(activeCategory, categories, products);
  }, [activeCategory, categories, products]);

  const subcategories = useMemo(() => {
    if (parentSubcategories.length > 0) {
      return ["All", ...parentSubcategories.map((s) => s.name)];
    }
    return getSubcategoriesForCategory(activeCategory);
  }, [activeCategory, parentSubcategories]);

  // Filter chips (subcategories) for right pane in listing
  const filterChips = useMemo(() => {
    if (!activeCategory) return ["All"];
    if (parentSubcategories.length > 0) {
      return ["All", ...parentSubcategories.map((s) => s.name)];
    }
    const subcats = getSubcategoriesForCategory(activeCategory).filter((s) => s !== "All");
    return ["All", ...subcats];
  }, [activeCategory, parentSubcategories]);

  const mobileListingEnabled = mobileView === "listing" || Boolean(debouncedMobileSearch);
  const mobileCatalogueFilters = useMemo(() => {
    const params = {
      sort: "featured",
      q: debouncedMobileSearch || undefined,
    };
    if (mobileView === "listing" && activeCategory) {
      const parent = activeCategory.label || activeCategory.name;
      const currentSub = activeFilterChip !== "All"
        ? activeFilterChip
        : (activeSubcategory !== "All" ? activeSubcategory : null);
      if (currentSub) {
        const found = categories.find((entry) => namesMatch(entry.name, currentSub));
        if (found) params.category_id = found.id;
        else {
          params.parent = parent;
          const parentCategory = categories.find((entry) => namesMatch(entry.name, parent));
          params.parent_category_id = parentCategory?.id || undefined;
          params.subcategory = currentSub;
        }
      } else {
        const children = parentSubcategories.map((entry) => entry.name).filter(Boolean);
        params.parent = parent;
        const parentCategory = categories.find((entry) => namesMatch(entry.name, parent));
        params.parent_category_id = parentCategory?.id || undefined;
        if (children.length) params.children = children;
      }
    }
    return params;
  }, [
    activeCategory,
    activeFilterChip,
    activeSubcategory,
    categories,
    debouncedMobileSearch,
    mobileView,
    parentSubcategories,
  ]);

  const {
    products: mobilePagedProducts,
    pagination: mobilePagination,
    loading: mobileProductsLoading,
    loadingMore: mobileLoadingMore,
    isRefreshing: mobileProductsRefreshing,
    error: mobileProductsError,
    loadMore: mobileLoadMore,
    reload: mobileReloadProducts,
  } = useShopCatalogue({
    categories,
    enabled: mobileListingEnabled,
    pageSize: SHOP_LIST_DEFAULT_LIMIT,
    filters: mobileCatalogueFilters,
  });

  const { deals: mobileDeals, arrivals: mobileArrivals } = useShopSections(
    categories,
    mobileView === "home" && !debouncedMobileSearch,
  );

  // Products belonging to the active category / search (server-paginated)
  const categoryProducts = mobilePagedProducts;
  const searchResults = debouncedMobileSearch ? mobilePagedProducts : [];
  const homeFeedProducts = catalog.length
    ? catalog
    : [...mobileDeals, ...mobileArrivals];

  useEffect(() => {
    const node = mobileLoadMoreRef.current;
    if (!node || !mobilePagination.hasNextPage) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) mobileLoadMore();
      },
      { rootMargin: "220px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [mobileLoadMore, mobilePagination.hasNextPage, mobilePagedProducts.length]);

  const navigateToCategory = (cat) => {
    setActiveCategoryId(cat?.id || cat?.label || cat?.name || null);
    setActiveSubcategory("All");
    setActiveFilterChip("All");
    setMobileView("listing");
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const navigateToHome = () => {
    setMobileView("home");
    setSearchQuery("");
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  return (
    <div className={`mobile-store-root ${isDark ? 'is-dark dark-mode' : ''}`}>
      <main className="mobile-main-content">
        {mobileView === "listing" && <button type="button" onClick={navigateToHome} className="inline-flex items-center gap-2 px-4 py-2 text-sm">
          <ArrowLeft size={16}/> Shop categories
        </button>}
        {/* VIEW 1: HOME / DISCOVERY */}
        {mobileView === "home" && (
          <div className="mobile-discovery-wrap">
            {/* Search Results Override if user is searching from header */}
            {searchQuery.trim() ? (
              <section className="mobile-search-results-section">
                <div className="mobile-section-title-row">
                  <h2 className="mobile-section-heading">Results for “{searchQuery}”</h2>
                  <span className="text-xs text-gray-500">{mobilePagination.total || searchResults.length} found</span>
                </div>

                {mobileProductsLoading && searchResults.length === 0 ? (
                  <div className="mobile-product-feed" aria-busy="true" aria-label="Loading products">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={`search-skel-${i}`} className="mobile-product-skeleton" aria-hidden="true" />
                    ))}
                  </div>
                ) : mobileProductsError && searchResults.length === 0 ? (
                  <div className="mobile-empty-feed" role="alert">
                    <p>{mobileProductsError}</p>
                    <button type="button" className="mobile-inquiry-btn" onClick={mobileReloadProducts}>Retry</button>
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="mobile-empty-feed">
                    <p>No materials matching “{searchQuery}”.</p>
                    <button
                      type="button"
                      className="mobile-clear-search-btn"
                      onClick={() => setSearchQuery("")}
                    >
                      Clear Search
                    </button>
                  </div>
                ) : (
                  <div className={`mobile-product-feed${mobileProductsRefreshing ? ' is-refreshing' : ''}`} aria-busy={mobileProductsRefreshing || mobileLoadingMore}>
                    <div className="store-listing-status" aria-live="polite">
                      {mobileProductsRefreshing ? 'Updating results…' : mobileLoadingMore ? 'Loading more products…' : ''}
                    </div>
                    {searchResults.map((product, index) => {
                      const cartProduct = Number(product.variant_count) === 1 && product.default_variant ? applyVariantToProduct(product, product.default_variant) : product;
                      const cartItem = cart.find((item) => getCartLineKey(item.product) === getCartLineKey(cartProduct));
                      const quantity = cartItem?.quantity || 0;
                      return (
                        <MobileProductCard
                          key={product.id}
                          product={product}
                          quantity={quantity}
                          onAdd={onAdd}
                          onChangeQty={onChangeQty}
                          onOptions={onOptions}
                          onQuote={onQuote}
                          onBuy={onBuy}
                          onDetails={onDetails}
                          selectedCity={selectedCity}
                          categories={categories}
                          isDark={isDark}
                          promotions={promotions}
                          priority={index < 3}
                          shippingSettings={activeShipping}
                        />
                      );
                    })}
                  </div>
                )}
              </section>
            ) : (
              <>
                {/* 2. Promo Banner */}
                {content?.mobile_banner_enabled !== false && (
                  <section className="mobile-promo-banner" aria-label="Special Bulk Order Offer">
                    <div className="mobile-promo-top-row">
                      {(content?.mobile_banner_pill !== "") && (
                        <span className="mobile-promo-pill">
                          {content?.mobile_banner_pill || "⚡ Delivered in 60 mins"}
                        </span>
                      )}
                      {(content?.mobile_banner_subpill !== "") && (
                        <span className="mobile-promo-subpill">
                          {content?.mobile_banner_subpill || "Direct Factory Rates"}
                        </span>
                      )}
                    </div>
                    <h2 className="mobile-promo-title">
                      {content?.mobile_banner_title || "Save up to 25% on Bulk Construction Materials"}
                    </h2>
                    <p className="mobile-promo-desc">
                      {content?.mobile_banner_desc || "Verified suppliers for Cement, TMT Bars, Brick & Sand with immediate site dispatch."}
                    </p>
                    <div className="mobile-promo-btn-row">
                      <button
                        type="button"
                        className="mobile-promo-cta"
                        onClick={() => onQuote(catalog[0] || null)}
                      >
                        {content?.mobile_banner_btn || "Request Bulk Quote"} <ArrowRight size={14} />
                      </button>
                    </div>
                  </section>
                )}

                {/* 3. Category Grid (Initial 6 categories with View All option) */}
                <section className="mobile-categories-section">
                  <div className="mobile-section-title-row">
                    <div>
                      <span className="mobile-section-kicker">EXPLORE MATERIALS</span>
                      <h2 className="mobile-section-heading">Shop by Category</h2>
                    </div>
                    {resolvedMainCategories.length > 8 ? (
                      <button
                        type="button"
                        className="mobile-category-header-view-all"
                        onClick={() => setShowAllCategories(!showAllCategories)}
                      >
                        {showAllCategories ? (
                          <>View less <ChevronUp size={14} /></>
                        ) : (
                          <>View all ({resolvedMainCategories.length}) <ChevronRight size={14} /></>
                        )}
                      </button>
                    ) : (
                      <span className="mobile-section-tag">8 Departments</span>
                    )}
                  </div>

                  {loading ? (
                    <div className="mobile-loading-grid">
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                        <div key={i} className="mobile-cat-skeleton" />
                      ))}
                    </div>
                  ) : (
                    <>
                      <div className="mobile-category-grid">
                        {displayedHomeCategories.map((cat) => {
                          const catLabel = cat.label || cat.name;
                          const Icon = getCategoryIcon(catLabel);
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              className="mobile-category-chip-btn"
                              onClick={() => navigateToCategory(cat)}
                              aria-label={`Browse ${catLabel}`}
                            >
                              <div className="mobile-category-square">
                                {(() => {
                                  // The admin-selected cover image is the one
                                  // shown for this category on every device.
                                  // Extra gallery images are only a fallback
                                  // for older category records without a cover.
                                  const catImgs = cat.image
                                    ? [cat.image]
                                    : Array.from(new Set((Array.isArray(cat.images) ? cat.images : []).filter(Boolean)));
                                  if (catImgs.length > 0) {
                                    return (
                                      <AutoSwipeGallery
                                        images={catImgs}
                                        alt={catLabel}
                                        delay={3000}
                                        showDots={false}
                                        style={{ width: '100%', height: '100%', borderRadius: '10px', overflow: 'hidden' }}
                                        imageStyle={{ objectFit: 'cover' }}
                                      />
                                    );
                                  }
                                  return <Icon size={26} className={isDark ? "text-sky-300" : "text-[#12283F]"} />;
                                })()}
                              </div>
                              <span className="mobile-category-label">{catLabel}</span>
                            </button>
                          );
                        })}
                      </div>

                      {resolvedMainCategories.length > 8 && (
                        <div className="mobile-category-view-all-wrap">
                          <button
                            type="button"
                            className="mobile-category-view-all-btn"
                            onClick={() => setShowAllCategories(!showAllCategories)}
                          >
                            {showAllCategories ? (
                              <>
                                View less <ChevronUp size={15} />
                              </>
                            ) : (
                              <>
                                View more <ChevronDown size={15} />
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </section>

                {/* Popular Quick-Order Materials */}
                <section className="mobile-quick-picks-section">
                  <div className="mobile-section-title-row">
                    <div>
                      <span className="mobile-section-kicker">POPULAR ON SITES</span>
                      <h2 className="mobile-section-heading">Trending Materials</h2>
                    </div>
                    <span className="text-xs text-[#E4572E] font-bold">Fastest Dispatch</span>
                  </div>

                  <div className="mobile-product-feed">
                    {homeFeedProducts.slice(0, 5).map((product, index) => {
                      const cartProduct = Number(product.variant_count) === 1 && product.default_variant ? applyVariantToProduct(product, product.default_variant) : product;
                      const cartItem = cart.find((item) => getCartLineKey(item.product) === getCartLineKey(cartProduct));
                      const quantity = cartItem?.quantity || 0;
                      return (
                        <MobileProductCard
                          key={product.id}
                          product={product}
                          quantity={quantity}
                          onAdd={onAdd}
                          onChangeQty={onChangeQty}
                          onOptions={onOptions}
                          onQuote={onQuote}
                          onBuy={onBuy}
                          onDetails={onDetails}
                          selectedCity={selectedCity}
                          isFreeDeliveryActive={isFreeDeliveryActive}
                          freeDeliveryMinOrder={freeDeliveryMinOrder}
                          categories={categories}
                          isDark={isDark}
                          promotions={promotions}
                          priority={index < 3}
                          shippingSettings={activeShipping}
                        />
                      );
                    })}
                  </div>
                </section>

                {/* Quick Home Services (At Your Doorstep) */}
                <Suspense fallback={<div className="mobile-product-skeleton" style={{ margin: '12px 16px', minHeight: 160 }} aria-hidden="true" />}>
                  <QuickServices className="pt-2 pb-8 px-3" />
                </Suspense>
              </>
            )}
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            VIEW 2: CATEGORY / PRODUCT LISTING PAGE (TWO-PANE LAYOUT)
           ───────────────────────────────────────────────────────────── */}
        {mobileView === "listing" && (
          <div className="mobile-two-pane-container">
            {/* LEFT PANE: Narrow (≈78px) vertical scrollable sidebar showing all remaining categories */}
            <aside className="mobile-left-sidebar" aria-label="Categories">
              {resolvedMainCategories.map((cat) => {
                const catLabel = cat.label || cat.name;
                const isActive = String(cat.id) === String(activeCategory?.id) || namesMatch(catLabel, activeCategory?.label || activeCategory?.name);
                const CatIcon = getCategoryIcon(catLabel);
                const catImg = cat.image || (Array.isArray(cat.images) ? cat.images[0] : null);
                return (
                  <button
                    key={cat.id}
                    ref={isActive ? activeCatBtnRef : null}
                    type="button"
                    className={`mobile-subcat-btn ${isActive ? "is-active" : ""}`}
                    onClick={() => {
                      setActiveCategoryId(cat.id || catLabel);
                      setActiveSubcategory("All");
                      setActiveFilterChip("All");
                      rightFeedRef.current?.scrollTo({ top: 0, behavior: "instant" });
                    }}
                    aria-label={catLabel}
                    aria-current={isActive ? "true" : undefined}
                  >
                    <div className="mobile-subcat-icon-wrap">
                      {catImg ? (
                        <ShopImage
                          src={catImg}
                          alt={catLabel}
                          width={26}
                          height={26}
                          className="object-cover rounded-md"
                          unoptimized
                        />
                      ) : (
                        <CatIcon size={20} />
                      )}
                    </div>
                    <span className="mobile-subcat-text">{catLabel}</span>
                  </button>
                );
              })}
            </aside>

            {/* RIGHT PANE: Scrollable single-column product feed */}
            <section ref={rightFeedRef} className="mobile-right-product-feed" aria-label="Products">
              {/* Horizontal filter chip row on top */}
              {filterChips.length > 1 && (
                <div className="mobile-filter-chips-row">
                  {filterChips.map((chip) => {
                    const isSelected = activeFilterChip === chip;
                    return (
                      <button
                        key={chip}
                        type="button"
                        className={`mobile-chip ${isSelected ? "is-selected" : ""}`}
                        style={
                          isSelected
                            ? {
                              backgroundColor: isDark ? "#38bdf8" : "#12283f",
                              color: isDark ? "#0f172a" : "#ffffff",
                              borderColor: isDark ? "#38bdf8" : "#12283f",
                            }
                            : undefined
                        }
                        onClick={() => setActiveFilterChip(chip)}
                        aria-pressed={isSelected}
                      >
                        {chip}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Subcategories visual showcase in mobile listing */}
              {(() => {
                const subcats = Array.isArray(activeCategory?.subcategories) ? activeCategory.subcategories : [];
                if (!subcats.length) return null;
                return (
                  <div className="mobile-subcategories-showcase">
                    {subcats.map((sub, idx) => {
                      const sName = typeof sub === 'object' && sub !== null ? sub.name : sub;
                      const sPrice = typeof sub === 'object' && sub !== null ? sub.price : '';
                      const sImgs = typeof sub === 'object' && sub !== null
                        ? Array.from(new Set([sub.image, ...(Array.isArray(sub.images) ? sub.images : [])].filter(Boolean)))
                        : [];
                      return (
                        <div
                          key={`${sName}-${idx}`}
                          className="mobile-subcat-card"
                          onClick={() => setActiveFilterChip(sName)}
                        >
                          <div className="mobile-subcat-card-img-wrap">
                            {sImgs.length > 0 ? (
                              <AutoSwipeGallery images={sImgs} alt={sName} delay={3200} showDots={false} />
                            ) : (
                              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Package size={20} className="text-gray-400" />
                              </div>
                            )}
                          </div>
                          <span className="mobile-subcat-card-name">{sName}</span>
                          <span className={`mobile-subcat-card-price ${!sPrice ? 'is-request' : ''}`}>
                            {sPrice ? (sPrice.startsWith('₹') ? sPrice : `₹${sPrice}`) : 'Price on request'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}

              {/* Product cards list */}
              <div className="store-listing-status" aria-live="polite">
                {mobileProductsRefreshing ? 'Updating results…' : mobileLoadingMore ? 'Loading more products…' : ''}
              </div>
              {mobileProductsLoading && categoryProducts.length === 0 ? (
                <div className="mobile-feed-cards" aria-busy="true" aria-label="Loading products">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={`list-skel-${i}`} className="mobile-product-skeleton" aria-hidden="true" />
                  ))}
                </div>
              ) : mobileProductsError && categoryProducts.length === 0 ? (
                <div className="mobile-empty-category" role="alert">
                  <p className={`font-bold text-sm ${isDark ? 'text-white' : 'text-[#12283F]'}`}>{mobileProductsError}</p>
                  <button type="button" className="mobile-inquiry-btn" onClick={mobileReloadProducts}>Retry</button>
                </div>
              ) : categoryProducts.length === 0 ? (
                <div className="mobile-empty-category">
                  <Package size={40} className="text-gray-300 mx-auto mb-2" />
                  <p className={`font-bold text-sm ${isDark ? 'text-white' : 'text-[#12283F]'}`}>
                    No materials listed under this category.
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Try another subcategory, clear filters, or request a custom quote.
                  </p>
                  <button
                    type="button"
                    className="mobile-inquiry-btn"
                    onClick={() => onQuote({ name: `${activeCategory?.name}${activeFilterChip && activeFilterChip !== 'All' ? ` - ${activeFilterChip}` : ''}`, category: activeCategory })}
                  >
                    Get Instant Quote for {activeFilterChip && activeFilterChip !== "All" ? activeFilterChip : activeCategory?.name}
                  </button>
                </div>
              ) : (
                <div className={`mobile-feed-cards${mobileProductsRefreshing ? ' is-refreshing' : ''}`} aria-busy={mobileProductsRefreshing || mobileLoadingMore}>
                  {categoryProducts.map((product, index) => {
                    const cartProduct = Number(product.variant_count) === 1 && product.default_variant ? applyVariantToProduct(product, product.default_variant) : product;
                    const cartItem = cart.find((item) => getCartLineKey(item.product) === getCartLineKey(cartProduct));
                    const quantity = cartItem?.quantity || 0;
                    return (
                      <MobileProductCard
                        key={product.id}
                        product={product}
                        quantity={quantity}
                        onAdd={onAdd}
                        onChangeQty={onChangeQty}
                        onOptions={onOptions}
                        onQuote={onQuote}
                        onBuy={onBuy}
                        onDetails={onDetails}
                        selectedCity={selectedCity}
                        isFreeDeliveryActive={isFreeDeliveryActive}
                        freeDeliveryMinOrder={freeDeliveryMinOrder}
                        categories={categories}
                        isDark={isDark}
                        promotions={promotions}
                        shippingSettings={activeShipping}
                        priority={index < 4}
                      />
                    );
                  })}
                  {mobilePagination.hasNextPage && (
                    <div ref={mobileLoadMoreRef} className="store-load-more-wrap" style={{ paddingBottom: 24 }}>
                      <button
                        type="button"
                        className="store-load-more-btn"
                        onClick={mobileLoadMore}
                        disabled={mobileLoadingMore}
                        aria-busy={mobileLoadingMore}
                      >
                        {mobileLoadingMore ? 'Loading…' : 'Load more products'}
                      </button>
                      <span>{categoryProducts.length} of {mobilePagination.total} shown</span>
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        )}

      </main>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MOBILE PRODUCT CARD (SINGLE-COLUMN FEED ITEM)
// ─────────────────────────────────────────────────────────────
const MobileProductCard = memo(function MobileProductCard({
  product,
  quantity = 0,
  onAdd,
  onChangeQty,
  onOptions,
  onQuote,
  onBuy,
  onDetails,
  selectedCity,
  isFreeDeliveryActive = false,
  freeDeliveryMinOrder = 50000,
  categories = [],
  isDark = false,
  promotions = [],
  shippingSettings = null,
  priority = false,
}) {
  const price = Number(product.price) || 0;
  const hasFixedPrice = price > 0;
  const mrp = Number(product.compare_at_price) || (price > 0 ? Math.round(price * 1.08) : 0);
  const discount = getProductDiscount(product);
  const bulkPrice = getLowestBulkPrice(product);
  const activePromos = getProductPromotions(product, promotions);
  const productImage = cloudinaryCardImageUrl(
    getProductImage(product, product.category || categories),
    240,
  );

  const normalizedCity = (selectedCity || "").trim().toLowerCase();
  const cityUnavailable = Boolean(
    normalizedCity &&
    Array.isArray(product.available_cities) &&
    product.available_cities.length > 0 &&
    !product.available_cities.some((c) => c && c.trim().toLowerCase() === normalizedCity)
  );
  const variantCount = Number(product.variant_count) || 0;
  const purchasableVariantCount = Number(product.purchasable_variant_count) || 0;
  const cartProduct = variantCount === 1 && product.default_variant ? applyVariantToProduct(product, product.default_variant) : product;
  const outOfStock = product.has_variants ? purchasableVariantCount === 0 : Boolean(product.fromSupplier && Number(product.quantity) <= 0);
  const canOrder = !cityUnavailable && !outOfStock;
  const isAvailable = canOrder;
  const detailId = product.product_id || (String(product.id).startsWith('supplier-') ? product.id.replace('supplier-', '') : product.id);
  const detailHref = `/ShopNow/${detailId}`;

  return (
    <article className="mobile-product-card">
      {/* Discount badge top-left */}
      {discount > 0 && (
        <span className="mobile-discount-badge">{discount}% OFF</span>
      )}

      <div className="mobile-card-inner">
        {/* Left: Product image */}
        <Link
          href={detailHref}
          className="mobile-card-img-btn"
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
          {productImage ? (
            <ShopImage
              src={productImage}
              alt={product.name}
              fill
              sizes="84px"
              className="object-cover rounded-xl"
              priority={priority}
              unoptimized
            />
          ) : (
            <div className="mobile-card-img-placeholder">
              <Package size={34} className={isDark ? "text-slate-400" : "text-[#12283F]/60"} />
            </div>
          )}
        </Link>

        {/* Right: Product details */}
        <div className="mobile-card-details">
          {/* Promotion / Delivery Strip */}
          <div className="store-card-promo-section">
            <div className="store-delivery-trust-row" style={{ fontSize: '9.5px', gap: '6px' }}>
              <span className="store-trust-item"><CreditCard size={10} /> Pay on Delivery</span>
            </div>
            {activePromos.length > 0 ? (
              activePromos.slice(0, 1).map((promo) => {
                const isFreeShipping = promo.promo_type === 'free_shipping';
                const promoSpendText = promo.min_cart_value > 0 ? `on orders above ${formatPromoSpend(promo.min_cart_value)}` : 'on all orders';
                return (
                  <div key={promo.id || promo.name} className="store-card-blue-promo" style={{ fontSize: '9.5px', padding: '2px 6px' }}>
                    <Truck size={10} />
                    <span>{isFreeShipping ? 'Free Delivery' : `${promo.discount_value}% Discount`} {promoSpendText}</span>
                  </div>
                );
              })
            ) : (
              <div className="store-card-blue-promo" style={{ fontSize: '9.5px', padding: '2px 6px' }}>
                <Truck size={10} />
                <span>Free Delivery on orders above ₹500</span>
              </div>
            )}
          </div>

          {/* Product Name */}
          <Link
            href={detailHref}
            className="mobile-card-title-btn"
          >
            <h3 className="mobile-card-title">{product.name}</h3>
          </Link>

          {cityUnavailable && (
            <span className="text-[10px] font-bold text-red-600 block mt-0.5">Out of stock in {selectedCity}</span>
          )}
          {outOfStock && !cityUnavailable && (
            <span className="text-[10px] font-bold text-red-600 block mt-0.5">Currently out of stock</span>
          )}

          {/* Price & MRP (only if rate is added) */}
          {hasFixedPrice && (
            <div className="mobile-card-price-row">
              {mrp > price && (
                <del className="mobile-card-mrp">₹{mrp.toLocaleString("en-IN")}</del>
              )}
              <strong className="mobile-card-price">
                {variantCount > 1 && Number(product.max_price) > price ? 'From ' : ''}₹{price.toLocaleString("en-IN")}
              </strong>
            </div>
          )}

          {/* Bulk Prices link (Image 2 style: Unlock Bulk Prices of ₹...) */}
          {bulkPrice ? (
            <button
              type="button"
              className="store-bulk-price-link"
              onClick={() => onQuote(product)}
            >
              Unlock Bulk Prices of ₹{bulkPrice.toLocaleString("en-IN")}
            </button>
          ) : null}

          {/* Action Row: Buy Now + Stepper or Add button */}
          <div className="mobile-card-actions" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px' }}>
            <button
              type="button"
              className={`mobile-buy-btn ${!isAvailable ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={!isAvailable}
              onClick={() => variantCount > 1 ? onOptions(product) : onBuy(cartProduct)}
            >
              Buy Now
            </button>
            {quantity > 0 ? (
              <div className="mobile-stepper" aria-label={`${product.name} quantity in cart`}>
                <button
                  type="button"
                  onClick={() => onChangeQty(cartProduct, -1)}
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span className="mobile-stepper-count">{quantity}</span>
                <button
                  type="button"
                  onClick={() => onChangeQty(cartProduct, 1)}
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className={`mobile-add-btn ${!isAvailable ? 'opacity-50 cursor-not-allowed' : ''}`}
                disabled={!isAvailable}
                onClick={(e) => variantCount > 1 ? onOptions(product, e) : onAdd(cartProduct, e)}
              >
                {!isAvailable ? "Out of Stock" : variantCount > 1 ? `${variantCount} Options` : "Add"}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
});
