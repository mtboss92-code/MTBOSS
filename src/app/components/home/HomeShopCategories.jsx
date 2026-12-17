"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, HardHat, ShoppingBag } from "lucide-react";
import "./HomeShopCategories.css";
import { getSubcategoriesForParent } from "@/app/ShopNow/categoryNavTree";

export default function HomeShopCategories({ all = false }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/shop-categories?fields=lite&fresh=1&t=${Date.now()}`, { cache: "no-store", signal: controller.signal })
      .then((response) => response.json())
      .then((data) => { if (data?.success) setCategories(Array.isArray(data.data) ? data.data : []); })
      .catch((error) => { if (error.name !== "AbortError") setCategories([]); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  const visibleCategories = categories.filter((category) => category?.is_active !== false && category?.name && category.shop_visibility !== "hidden");
  return (
    <section className="home-shop-categories">
      <div className="home-shop-categories-inner">
        {!all && (
          <div className="home-shop-shortcuts">
            <Link href="/Services/all" className="home-shop-shortcut">
              <span className="home-shop-shortcut-icon"><HardHat size={28} aria-hidden="true" /></span>
              <span className="home-shop-shortcut-label">Construction Services</span>
              <span className="home-shop-shortcut-arrow"><ArrowRight size={20} aria-hidden="true" /></span>
            </Link>
            <Link href="/ShopNow" className="home-shop-shortcut home-shop-shortcut-shop">
              <span className="home-shop-shortcut-icon"><ShoppingBag size={26} aria-hidden="true" /></span>
              <span className="home-shop-shortcut-label">Shop Now</span>
              <span className="home-shop-shortcut-arrow"><ArrowRight size={20} aria-hidden="true" /></span>
            </Link>
          </div>
        )}
        <div className="home-shop-categories-heading"><h2>Shop by category</h2>{!all && <Link href="/categories">View More →</Link>}</div>
        {loading ? <div className="home-shop-categories-empty">Loading categories…</div> : visibleCategories.length ? (
          <div className="home-shop-categories-viewport"><div className={`home-shop-categories-track${all ? " is-grid" : ""}`}>
            {visibleCategories.map((category) => {
              const label = category.nav_label || category.name;
              const image = category.image || category.emoji_image || category.images?.[0];
              const subcategoryCount = getSubcategoriesForParent(category, visibleCategories, []).length;
              return <Link key={category.id} href={`/ShopNow?category=${encodeURIComponent(category.name)}`} className="home-shop-category"><span className="home-shop-category-image">{image ? <img src={image} alt="" loading="lazy" /> : <span className="home-shop-category-icon">{category.emoji || "▦"}</span>}</span><span className="home-shop-category-name">{label}</span><span className="home-shop-category-count">{subcategoryCount} {subcategoryCount === 1 ? "subcategory" : "subcategories"}</span><span className="home-shop-category-explore">Explore Now →</span></Link>;
            })}
          </div></div>
        ) : <div className="home-shop-categories-empty">No categories available.</div>}
      </div>
    </section>
  );
}
