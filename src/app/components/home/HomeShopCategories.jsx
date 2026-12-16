"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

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

  const visibleCategories = all ? categories : [...categories, ...categories];
  return (
    <section className="home-shop-categories">
      <style jsx>{`
        .home-shop-categories{padding:34px 24px 42px;background:#f8fafc;overflow:hidden}
        .home-shop-categories-inner{max-width:1280px;margin:0 auto}
        .home-shop-categories-heading{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:18px}
        .home-shop-categories-heading h2{margin:0;font-size:clamp(22px,3vw,32px);font-weight:900;color:#111827}
        .home-shop-categories-heading a{color:#168fe5;font-size:14px;font-weight:800;text-decoration:none;white-space:nowrap}
        .home-shop-shortcuts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-bottom:24px}
        .home-shop-shortcut{position:relative;display:flex;align-items:center;justify-content:space-between;min-height:88px;padding:14px 18px;border:1px solid #dbeafe;border-radius:22px;text-decoration:none;font-size:17px;font-weight:900;box-shadow:0 6px 14px rgba(15,23,42,.1);transition:transform .2s ease,box-shadow .2s ease,filter .2s ease}
        .home-shop-shortcut:hover{transform:translateY(-3px);box-shadow:0 14px 28px rgba(15,23,42,.14);filter:saturate(1.12)}
        .home-shop-shortcut:first-child{background:linear-gradient(120deg,#fff7e8,#ffedc7);color:#713f12;border-color:#fed7aa}.home-shop-shortcut:last-child{background:linear-gradient(120deg,#eff8ff,#dbeafe);color:#123f72;border-color:#bfdbfe}
        .home-shop-shortcut-label{display:flex;align-items:center;gap:12px}.home-shop-shortcut-icon{display:grid;place-items:center;width:48px;height:48px;margin:0;border-radius:14px;background:rgba(255,255,255,.92);font-size:25px;box-shadow:0 3px 9px rgba(15,23,42,.07)}
        .home-shop-shortcut-arrow{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:#f97316;color:#fff;font-size:22px;transition:transform .2s ease}.home-shop-shortcut:hover .home-shop-shortcut-arrow{transform:translateX(3px)}.home-shop-shortcut:last-child .home-shop-shortcut-arrow{background:#2563eb}
        .home-shop-categories-viewport{display:block;width:100%;max-width:100%;overflow:hidden;}
        .home-shop-categories-viewport::-webkit-scrollbar{display:none}
        .home-shop-categories-track{display:flex!important;flex-flow:row nowrap!important;align-items:stretch;gap:16px;width:max-content!important;min-width:max-content;padding:2px 2px 14px;${all ? "display:grid!important;width:100%!important;min-width:0;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));" : "animation:homeCategoryScroll 36s linear infinite;"}}
        .home-shop-categories-viewport:hover .home-shop-categories-track{animation-play-state:paused}
        .home-shop-category{box-sizing:border-box!important;width:248px!important;min-width:248px!important;max-width:248px!important;height:268px!important;flex:0 0 248px!important;display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;gap:0;overflow:hidden;padding:0;border:1px solid #e5e7eb;border-radius:16px;background:#fff;color:#1f2937;text-align:left;text-decoration:none;font-size:15px;font-weight:800;box-shadow:0 4px 12px rgba(15,23,42,.06)}
        .home-shop-category-image{display:block!important;position:relative!important;width:100%!important;height:146px!important;min-height:146px!important;max-height:146px!important;flex:0 0 146px!important;overflow:hidden;background:#f1f5f9}
        .home-shop-category-image img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover;padding:0}.home-shop-category-name{display:-webkit-box;min-height:48px;max-height:48px;overflow:hidden;padding:12px 16px 4px;line-height:16px;text-transform:uppercase;overflow-wrap:anywhere;-webkit-box-orient:vertical;-webkit-line-clamp:2}
        .home-shop-category-explore{display:block;padding:4px 16px 12px;color:#168fe5;font-weight:800}
        .home-shop-category-icon{width:44px;height:44px;display:grid;place-items:center;border-radius:14px;background:#e7f2ff;color:#168fe5;font-size:24px}
        .home-shop-categories-empty{padding:20px;color:#64748b}
        @keyframes homeCategoryScroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}
        @media(prefers-reduced-motion:reduce){.home-shop-categories-track{animation:none!important}}
        @media(max-width:900px){.home-shop-category{width:220px!important;min-width:220px!important;max-width:220px!important;flex-basis:220px!important;height:242px!important}.home-shop-category-image{height:134px!important;min-height:134px!important;max-height:134px!important;flex-basis:134px!important}}
        @media(max-width:640px){.home-shop-categories{padding:28px 16px 36px}.home-shop-shortcuts{gap:10px;margin-bottom:22px}.home-shop-shortcut{min-height:88px;padding:10px 12px;border-radius:20px;font-size:14px}.home-shop-shortcut-label{gap:9px}.home-shop-shortcut-icon{width:42px;height:42px;font-size:22px}.home-shop-shortcut-arrow{width:36px;height:36px;font-size:19px}.home-shop-category{width:210px!important;min-width:210px!important;max-width:210px!important;flex-basis:210px!important;height:232px!important}.home-shop-category-image{height:126px!important;min-height:126px!important;max-height:126px!important;flex-basis:126px!important}}
      `}</style>
      <div className="home-shop-categories-inner">
        {!all && <div className="home-shop-shortcuts"><Link href="/Services/all" className="home-shop-shortcut"><span className="home-shop-shortcut-label"><span className="home-shop-shortcut-icon">🏗️</span>Construction Services</span><span className="home-shop-shortcut-arrow">→</span></Link><Link href="/ShopNow" className="home-shop-shortcut"><span className="home-shop-shortcut-label"><span className="home-shop-shortcut-icon">🛍️</span>Shop Now</span><span className="home-shop-shortcut-arrow">→</span></Link></div>}
        <div className="home-shop-categories-heading"><h2>Shop by category</h2>{!all && <Link href="/categories">View More →</Link>}</div>
        {loading ? <div className="home-shop-categories-empty">Loading categories…</div> : categories.length ? (
          <div className="home-shop-categories-viewport"><div className={`home-shop-categories-track${all ? " is-grid" : ""}`}>
            {visibleCategories.map((category, index) => {
              const label = category.nav_label || category.name;
              const image = category.image || category.emoji_image || category.images?.[0];
              return <Link key={`${category.id}-${index}`} href={`/ShopNow?category=${encodeURIComponent(category.name)}`} className="home-shop-category" style={{ boxSizing: "border-box", width: 248, minWidth: 248, maxWidth: 248, height: 268, flex: "0 0 248px", display: "flex", flexDirection: "column", overflow: "hidden" }}><span className="home-shop-category-image" style={{ position: "relative", display: "block", boxSizing: "border-box", width: "100%", minWidth: 0, maxWidth: "100%", height: 146, minHeight: 146, maxHeight: 146, flex: "0 0 146px", overflow: "hidden" }}>{image ? <img src={image} alt="" loading="lazy" style={{ position: "absolute", inset: 0, display: "block", width: "100%", height: "100%", maxWidth: "100%", objectFit: "cover" }} /> : <span className="home-shop-category-icon">{category.emoji || "▦"}</span>}</span><span className="home-shop-category-name" style={{ boxSizing: "border-box", display: "-webkit-box", width: "100%", minHeight: 48, maxHeight: 48, overflow: "hidden", WebkitBoxOrient: "vertical", WebkitLineClamp: 2, overflowWrap: "anywhere" }}>{label}</span><span className="home-shop-category-explore">Explore →</span></Link>;
            })}
          </div></div>
        ) : <div className="home-shop-categories-empty">No categories available.</div>}
      </div>
    </section>
  );
}
