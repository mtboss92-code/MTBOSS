"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import { localizeShopText, useLanguage } from "@/lib/i18n";
import {
  CATEGORY_NAV_TREE,
  DIRECT_NAV_BUTTONS,
  normalizeName,
  namesMatch,
  resolveCategoryNav,
  resolveDirectNavItem,
} from "./categoryNavTree";

export default function ShopCategoryNav({
  categories = [],
  mainCategories = [],
  products = [],
  activeCategory,
  activeSearch = "",
  activeParentCategory = null,
  activeSubcategory = null,
  onSelectCategory,
}) {
  const { language, t } = useLanguage();
  const parents = useMemo(
    () => resolveCategoryNav(CATEGORY_NAV_TREE, categories, products),
    [categories, products],
  );
  const directButtons = useMemo(
    () => DIRECT_NAV_BUTTONS.map((label) => resolveDirectNavItem(label, categories, products)).filter(Boolean),
    [categories, products],
  );
  const recentArrivals = useMemo(() => {
    if (!Array.isArray(products) || products.length === 0) return [];
    const seen = new Set();
    return [...products]
      .filter((p) => {
        if (!p || (!p.name && !p.id)) return false;
        const key = p.product_id ? `supplier-${p.product_id}` : p.id;
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort((a, b) => {
        const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
        if (dateB !== dateA) return dateB - dateA;
        return (Number(b.product_id || b.id) || 0) - (Number(a.product_id || a.id) || 0);
      })
      .slice(0, 10);
  }, [products]);

  const [openId, setOpenId] = useState(null);
  const [allOpen, setAllOpen] = useState(false);
  const [allSearch, setAllSearch] = useState('');
  const navRef = useRef(null);
  const closeTimer = useRef(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const closeMenu = useCallback(() => {
    clearCloseTimer();
    setOpenId(null);
  }, [clearCloseTimer]);

  const allCategories = useMemo(() => {
    const seen = new Set();
    // The navbar can still resolve its configured/static categories while the
    // lightweight category API response is loading. Keep the drawer useful in
    // that state too instead of showing an empty result.
    const fallbackCategories = parents.map((parent) => {
      const mainCategory = mainCategories.find((item) => item.id === parent.id || normalizeName(item.label) === normalizeName(parent.label));
      return {
        id: parent.id,
        name: parent.label,
        nav_label: parent.label,
        image: mainCategory?.image || mainCategory?.coverImage || '',
        images: mainCategory?.images || [],
        emoji: '•',
        is_active: true,
        shop_visibility: 'navbar',
        sort_order: 0,
      };
    });
    const hasCivilCategory = [...categories, ...fallbackCategories].some((category) =>
      normalizeName(category.nav_label || category.name) === 'civil&interiors'
    );
    const sourceCategories = categories.length ? categories : fallbackCategories;
    return sourceCategories
      .filter((category) => category?.is_active !== false && category?.name)
      .filter((category) => category.shop_visibility === 'all_categories')
      .filter((category) => !(
        hasCivilCategory
        && ['building materials', 'building material'].includes(normalizeName(category.name))
      ))
      .map((category) => {
        const mainCategory = mainCategories.find((item) => item.id === category.id || normalizeName(item.label) === normalizeName(category.name));
        return {
          ...category,
          image: category.image || mainCategory?.image || mainCategory?.coverImage || category.images?.[0] || '',
        };
      })
      .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0))
      .filter((category) => {
        const key = normalizeName(category.name);
        if (seen.has(key)) return false;
        seen.add(key);
        return !allSearch.trim() || key.includes(normalizeName(allSearch));
      });
  }, [categories, mainCategories, parents, allSearch]);

  const openMenu = useCallback((id) => {
    clearCloseTimer();
    setOpenId(id);
  }, [clearCloseTimer]);

  const toggleMenu = useCallback((id) => {
    clearCloseTimer();
    setOpenId((current) => (current === id ? null : id));
  }, [clearCloseTimer]);

  useEffect(() => {
    if (!openId) return undefined;

    const onPointerDown = (event) => {
      if (!navRef.current?.contains(event.target)) closeMenu();
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        const trigger = navRef.current?.querySelector(`[data-parent-id="${openId}"]`);
        closeMenu();
        if (trigger instanceof HTMLElement) trigger.focus();
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openId, closeMenu]);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  if (!parents.length) return null;

  const leafIsActive = (child) => {
    if (activeSubcategory && (normalizeName(child.label) === normalizeName(activeSubcategory) || namesMatch(child.label, activeSubcategory))) {
      return true;
    }
    // Never mark a fallback 'all' child as active — only real category IDs count
    if (child.categoryId == null || child.categoryId === 'all') return false;
    if (String(child.categoryId) !== String(activeCategory)) return false;
    if (!child.search) return !normalizeName(activeSearch);
    return normalizeName(activeSearch) === normalizeName(child.search)
      || normalizeName(activeSearch).includes(normalizeName(child.search))
      || normalizeName(child.search).includes(normalizeName(activeSearch));
  };

  const handleLeafSelect = (child, parent) => {
    if (child.disabled && !child.search && child.categoryId == null) return;
    onSelectCategory?.(child.categoryId ?? "all", {
      search: child.memberSubcategories ? '' : (child.search || child.label),
      subcategory: child.label,
      subcategoryMembers: child.memberSubcategories || null,
      parentCategory: parent?.label || null,
      parentId: parent?.id || null,
    });
    closeMenu();
  };

  const handleParentSelect = (parent) => {
    closeMenu();
    onSelectCategory?.("all", {
      parentCategory: parent.label,
      parentId: parent.id,
      exploreParent: true,
      subcategory: null,
      search: "",
    });
  };

  const handleParentKeyDown = (event, parent, childCount) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleMenu(parent.id);
      return;
    }
    if (event.key === "ArrowDown" && childCount > 0) {
      event.preventDefault();
      openMenu(parent.id);
      requestAnimationFrame(() => {
        const first = navRef.current?.querySelector(`[data-parent-panel="${parent.id}"] [role="menuitem"]:not([aria-disabled="true"])`)
          || navRef.current?.querySelector(`[data-parent-panel="${parent.id}"] [role="menuitem"]`);
        if (first instanceof HTMLElement) first.focus();
      });
    }
  };

  const handleLeafKeyDown = (event, parent, index, items) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu();
      const trigger = navRef.current?.querySelector(`[data-parent-id="${parent.id}"]`);
      if (trigger instanceof HTMLElement) trigger.focus();
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      const next = (index + delta + items.length) % items.length;
      const button = navRef.current?.querySelector(`[data-parent-panel="${parent.id}"] [data-leaf-index="${next}"]`);
      if (button instanceof HTMLElement) button.focus();
    }
  };

  return (
    <nav
      ref={navRef}
      className={`store-category-nav${openId ? " is-open" : ""}`}
      aria-label="Shop categories"
    >
      <div className="store-category-nav-inner">
        <button
          type="button"
          className={`store-category-all-btn${String(activeCategory) === "all" ? " is-active" : ""}`}
          onClick={() => {
            closeMenu();
            setAllOpen((value) => !value);
          }}
        >
          <Menu size={17} aria-hidden="true" />
                          <span>{t("allCategories")}</span>
        </button>
        {allOpen && (
          <>
            <button type="button" className="store-category-all-backdrop" aria-label="Close all categories" onClick={() => setAllOpen(false)} />
            <aside className="store-all-categories-drawer" aria-label="All categories">
              <div className="store-all-categories-header">
                <h2>{t("allCategories")}</h2>
                <button type="button" onClick={() => setAllOpen(false)} aria-label="Close"><X size={24} /></button>
              </div>
              <label className="store-all-categories-search">
                <Search size={18} aria-hidden="true" />
                <input value={allSearch} onChange={(event) => setAllSearch(event.target.value)} placeholder={t("searchCategory")} autoFocus />
              </label>
              <div className="store-all-categories-list">
                {allCategories.map((category) => (
                  <button key={category.id} type="button" onClick={() => {
                    setAllOpen(false);
                    setAllSearch('');
                    onSelectCategory?.('all', { parentCategory: category.nav_label || category.name, parentCategoryRecord: category, subcategory: null, search: '', exploreParent: true, fromAllCategories: true });
                  }}>
                    {category.image ? <img src={category.image} alt="" /> : <span className="store-all-category-icon">{category.emoji || '•'}</span>}
                    <span>{localizeShopText(language, category.nav_label || category.name)}</span>
                    <ChevronDown size={16} className="store-all-category-arrow" aria-hidden="true" />
                  </button>
                ))}
                {!allCategories.length && <p className="store-all-categories-empty">{t("noCategories")}</p>}
              </div>
            </aside>
          </>
        )}
        {parents.map((parent) => {
          const isOpen = openId === parent.id;
          const hasActiveChild = parent.children.some((child) => leafIsActive(child));
          const isParentActive = Boolean(
            (activeParentCategory && (namesMatch(activeParentCategory, parent.label) || activeParentCategory === parent.id))
            || hasActiveChild
          );
          // New Launches is a normal admin-managed category. Product recency
          // belongs only to the storefront's New Arrivals section, not here.
          const isNewLaunches = false;

          return (
            <div
              key={parent.id}
              className={`store-category-parent${isOpen ? " is-open" : ""}${isParentActive ? " has-active" : ""}`}
              style={parent.id === 'tools' ? { order: 100 } : undefined}
              onMouseEnter={() => {
                openMenu(parent.id);
              }}
              onMouseLeave={() => {
                clearCloseTimer();
                closeTimer.current = setTimeout(() => {
                  setOpenId((current) => (current === parent.id ? null : current));
                }, 120);
              }}
            >
              <button
                type="button"
                className="store-category-parent-btn"
                data-parent-id={parent.id}
                aria-haspopup="true"
                aria-expanded={isOpen}
                aria-controls={`store-category-panel-${parent.id}`}
                // The desktop/tablet storefront is hover-first. Keeping an
                // already-open menu open on click prevents the touch/mouse
                // event sequence from immediately closing (blinking) it.
                onClick={() => openMenu(parent.id)}
                onKeyDown={(event) => handleParentKeyDown(event, parent, parent.children.length)}
              >
                <span>{localizeShopText(language, parent.label)}</span>
                <ChevronDown size={14} className="store-category-chevron" aria-hidden="true" />
              </button>

              <div
                id={`store-category-panel-${parent.id}`}
                className={`store-category-dropdown${isNewLaunches ? " is-recent-only" : ""}`}
                data-parent-panel={parent.id}
                role="menu"
                hidden={!isOpen}
              >
                {!isNewLaunches && (
                  <div className="store-category-explore-header" style={{ padding: '6px 12px', borderBottom: '1px solid #f1f5f9', marginBottom: '4px' }}>
                    <button
                      type="button"
                      role="menuitem"
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '6px 8px',
                        borderRadius: '6px',
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        fontSize: '12px',
                        fontWeight: '700',
                        color: 'var(--brand-blue, #0077c8)',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                      onClick={() => handleParentSelect(parent)}
                    >
                      <span>{language === "HI" ? `सभी ${localizeShopText(language, parent.label)} देखें` : `Explore all ${parent.label}`}</span>
                      <span>→</span>
                    </button>
                  </div>
                )}
                {isNewLaunches ? (
                  <div className="store-category-recent-section">
                    <div className="store-category-recent-header">
                      <span className="store-category-recent-title">⚡ Just Added (New Arrivals)</span>
                      <span className="store-category-recent-pill">New</span>
                    </div>
                    <div className="store-category-recent-list">
                      {recentArrivals.length > 0 ? (
                        recentArrivals.map((product) => {
                          const detailId = product.product_id || (String(product.id).startsWith("supplier-") ? product.id.replace("supplier-", "") : product.id);
                          const detailHref = `/ShopNow/${detailId}`;
                          const price = Number(product.price);
                          const productImage = product.image_url || product.image;
                          return (
                            <Link
                              key={product.id}
                              href={detailHref}
                              className="store-category-recent-item"
                              onClick={closeMenu}
                              title={`${language === "HI" ? "देखें" : "View"} ${localizeShopText(language, product.name)}`}
                            >
                              <div className="store-category-recent-thumb">
                                {productImage ? (
                                  <img src={productImage} alt={localizeShopText(language, product.name)} />
                                ) : (
                                  <span>📦</span>
                                )}
                              </div>
                              <div className="store-category-recent-info">
                                <span className="store-category-recent-name">{product.name_hi || localizeShopText(language, product.name)}</span>
                                <span className="store-category-recent-meta">
                                  {price > 0 ? (
                                    <strong className="store-category-recent-price">
                                      ₹{price.toLocaleString("en-IN")}{product.unit ? ` / ${product.unit}` : ""}
                                    </strong>
                                  ) : (
                                    <span className="store-category-recent-cat">
                                      {typeof product.category === "object" ? product.category?.name : (product.category || "View product")}
                                    </span>
                                  )}
                                  <span className="store-category-recent-arrow" aria-hidden="true">→</span>
                                </span>
                              </div>
                            </Link>
                          );
                        })
                      ) : (
                        <div className="store-category-recent-empty">
                          No newly added products found.
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div>
                    {parent.children.map((child, index) => {
                      const isActive = leafIsActive(child);
                      return (
                        <button
                          key={child.label}
                          type="button"
                          role="menuitem"
                          data-leaf-index={index}
                          className={`store-category-leaf${isActive ? " is-active" : ""}${child.disabled ? " is-disabled" : ""}`}
                          disabled={child.disabled}
                          aria-disabled={child.disabled}
                          title={child.disabled ? "Coming soon" : undefined}
                          onClick={() => handleLeafSelect(child, parent)}
                          onKeyDown={(event) => handleLeafKeyDown(event, parent, index, parent.children)}
                        >
                      <span>{localizeShopText(language, child.label)}</span>
                          {child.disabled && <small>Coming soon</small>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {directButtons.map((item) => {
          // Never highlight a direct button when its categoryId is 'all' (fallback)
          const isActive = item.categoryId != null
            && item.categoryId !== 'all'
            && String(item.categoryId) === String(activeCategory)
            && !normalizeName(activeSearch);
          return (
            <button
              key={item.label}
              type="button"
              className={`store-category-all-btn${isActive ? " is-active" : ""}${item.disabled ? " is-disabled" : ""}`}
              style={item.label === 'Paints' ? { order: 99 } : undefined}
              disabled={item.disabled}
              aria-disabled={item.disabled}
              title={item.disabled ? "Coming soon" : undefined}
              onClick={() => {
                if (item.disabled) return;
                closeMenu();
                if (item.categoryId === 'all' || item.categoryId == null) {
                  onSelectCategory?.('all', { search: item.search || item.label, parentCategory: item.label, subcategory: item.label, isDirect: true });
                } else {
                  onSelectCategory?.(item.categoryId, { search: item.search || '', parentCategory: item.label, subcategory: item.label, isDirect: true });
                }
              }}
            >
              {localizeShopText(language, item.label)}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
