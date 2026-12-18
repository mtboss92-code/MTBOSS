"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useShopCatalogue } from "@/hooks/useShopCatalogue";
import { HomeFeaturedCarousel } from "@/app/ShopNow/Storefront";
import "../../shop.css";

const titles = {
  featured: "Featured Products",
  deals: "Deals on Materials",
  arrivals: "New Arrivals",
};

export default function MobileCollectionPage() {
  const { section } = useParams();
  const title = titles[section];
  const [cart, setCart] = useState([]);
  const { products, loading, loadingMore, error, pagination, loadMore, reload } = useShopCatalogue({
    enabled: Boolean(title),
    pageSize: 24,
    filters: { section, sort: section === "arrivals" ? "newest" : "featured" },
  });

  const add = (product) => setCart((current) => [...current, { product, quantity: 1 }]);
  const change = (product, delta) => setCart((current) => current
    .map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + delta } : item)
    .filter((item) => item.quantity > 0));
  const quote = (product) => { window.location.href = `/ShopNow?category=${encodeURIComponent(product.category?.name || "")}&product=${encodeURIComponent(product.name || "")}`; };
  const buy = (product) => { window.location.href = `/ShopNow/${product.product_id || String(product.id).replace(/^supplier-/, "")}/checkout?from=shop`; };

  if (!title) return <main className="p-4"><Link href="/ShopNow">Back to Shop Now</Link><p>Collection not found.</p></main>;

  return (
    <main className="mx-auto max-w-5xl p-4">
      <Link href="/ShopNow" className="inline-flex min-h-11 items-center text-blue-600">Back to Shop Now</Link>
      <h1 className="mb-4 text-2xl font-bold">{title}</h1>
      {loading && <p role="status">Loading products…</p>}
      {error && <div role="alert"><p>{error}</p><button type="button" className="min-h-11 text-blue-600" onClick={reload}>Try again</button></div>}
      {!loading && !error && products.length === 0 && <p>No products available in this collection.</p>}
      <HomeFeaturedCarousel sectionId={`shop-${section}`} title={title} products={products} loading={loading} cart={cart} onAdd={add} onChangeQty={change} onQuote={quote} onBuy={buy} selectedCity="" grid />
      {pagination.hasNextPage && <button type="button" onClick={loadMore} disabled={loadingMore} className="mt-5 min-h-11 rounded-lg bg-blue-600 px-5 text-white disabled:opacity-60">{loadingMore ? "Loading…" : "Load more products"}</button>}
    </main>
  );
}
