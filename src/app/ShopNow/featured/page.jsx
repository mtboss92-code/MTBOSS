"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toStorefrontProduct } from "@/lib/shop-catalogue";
import { HomeFeaturedCarousel } from "@/app/ShopNow/Storefront";
import "../shop.css";

export default function ShopSectionPage() {
  const section = "featured";
  const title = "Featured Products";
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/shop-material-options?section=${section}&limit=48&sort=featured`, { signal: controller.signal, cache: "default" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data?.success) throw new Error(data?.error || "Unable to load products");
        setProducts((data.data?.products || []).map((product) => toStorefrontProduct(product)).filter(Boolean));
      })
      .catch((error) => { if (error.name !== "AbortError") setProducts([]); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [section]);

  const add = (product) => setCart((current) => [...current, { product, quantity: 1 }]);
  const change = (product, delta) => setCart((current) => current
    .map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + delta } : item)
    .filter((item) => item.quantity > 0));
  const quote = (product) => { window.location.href = `/ShopNow?category=${encodeURIComponent(product.category?.name || "")}&product=${encodeURIComponent(product.name || "")}`; };
  const buy = (product) => { window.location.href = `/ShopNow/${product.product_id || String(product.id).replace(/^supplier-/, "")}/checkout?from=shop`; };

  return (
    <main className="shop-page" style={{ minHeight: "100vh", padding: "40px max(24px, calc((100vw - 1280px) / 2)" }}>
      <Link href="/ShopNow" style={{ display: "inline-block", marginBottom: 24, color: "#168fe5", fontWeight: 700 }}>← Shop Now</Link>
      <h1 style={{ marginBottom: 24 }}>{title}</h1>
      <HomeFeaturedCarousel sectionId={`shop-${section}`} title={title} products={products} loading={loading} cart={cart} onAdd={add} onChangeQty={change} onQuote={quote} onBuy={buy} selectedCity="" grid />
    </main>
  );
}
