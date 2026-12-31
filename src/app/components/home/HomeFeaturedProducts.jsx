"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toStorefrontProduct } from "@/lib/shop-catalogue";
import { groupShopProductsByName, HomeFeaturedCarousel } from "@/app/ShopNow/Storefront";
import { getCartLineKey } from "@/lib/shop-variants";

export default function HomeFeaturedProducts({ section = "featured" }) {
  const isDeals = section === "deals";
  const isArrivals = section === "arrivals";
  const title = isDeals ? "Deal of the Week" : isArrivals ? "New Arrivals" : "Featured Products";
  const selectedCity = "";
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    fetch(`/api/shop-material-options?section=${section}&limit=48&sort=${isArrivals ? "newest" : "featured"}`, {
      signal: controller.signal,
      cache: "default",
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data?.success) throw new Error(data?.error || "Could not load featured products");
        return data.data?.products || [];
      })
      .then((products) => {
        if (!cancelled) setFeatured(groupShopProductsByName(products.map((product) => toStorefrontProduct(product)).filter(Boolean)));
      })
      .catch((error) => {
        if (error?.name !== "AbortError" && !cancelled) setFeatured([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [section, isArrivals]);

  const addToCart = useCallback((product) => {
    const target = Number(product?.variant_count) === 1 && product?.default_variant
      ? { ...product, ...product.default_variant, product_id: product.product_id, category: product.category, fromSupplier: true }
      : product;
    const key = getCartLineKey(target);
    setCart((current) => {
      const existing = current.find((item) => getCartLineKey(item.product) === key);
      return existing
        ? current.map((item) => getCartLineKey(item.product) === key ? { ...item, quantity: item.quantity + 1 } : item)
        : [...current, { product: target, quantity: 1 }];
    });
  }, []);

  const changeCartQuantity = useCallback((product, delta) => {
    const key = getCartLineKey(product);
    setCart((current) => current
      .map((item) => getCartLineKey(item.product) === key ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item)
      .filter((item) => item.quantity > 0));
  }, []);

  const onQuote = useCallback((product) => {
    const params = new URLSearchParams({ category: product.category?.name || "", product: product.name || "" });
    window.location.href = `/ShopNow?${params.toString()}`;
  }, []);

  const onBuy = useCallback((product) => {
    const id = product.product_id || String(product.id).replace(/^supplier-/, "");
    window.location.href = `/ShopNow/${id}/checkout?from=shop`;
  }, []);

  return (
    <section className="home-featured-products">
      <style jsx>{`
        .home-featured-products { padding: 52px 24px; background: #f8fafc; }
        .home-featured-inner { max-width: 1280px; margin: 0 auto; }
        .home-featured-heading { display:flex; align-items:end; justify-content:space-between; gap:16px; margin-bottom:22px; }
        .home-featured-kicker { margin:0 0 7px; color:#1683d8; font-size:12px; font-weight:900; letter-spacing:.22em; text-transform:uppercase; }
        .home-featured-title { margin:0; color:#111827; font-size:clamp(28px,4vw,42px); font-weight:900; letter-spacing:-.04em; }
        .home-featured-copy { margin:7px 0 0; color:#64748b; font-size:15px; }
        .home-featured-link { flex:none; border-radius:8px; padding:13px 20px; background:#168fe5; color:white; font-size:14px; font-weight:800; text-decoration:none; }
        .home-featured-empty { padding:28px; border:1px dashed #cbd5e1; border-radius:12px; color:#475569; background:white; text-align:center; }
        :global(.home-featured-products .store-all-products-track) { grid-template-columns:repeat(4,minmax(0,1fr)); }
        @media(max-width:900px) { :global(.home-featured-products .store-product-carousel-item:nth-child(n+4)) { display:none; } }
        @media(max-width:560px) { :global(.home-featured-products .store-product-carousel-item:nth-child(n+3)) { display:none; } }
        @media(max-width:640px) { .home-featured-products { padding:34px 14px; } .home-featured-heading { align-items:flex-start; flex-direction:column; } .home-featured-link { width:100%; text-align:center; } }
      `}</style>
      <div className="home-featured-inner">
        <div className="home-featured-heading">
          <div>
            <p className="home-featured-kicker">{isDeals ? "Current Offers" : isArrivals ? "Just Added" : "Handpicked for you"}</p>
            <h2 id={`home-${section}-products-heading`} className="home-featured-title">{title}</h2>
          </div>
          <Link href={isDeals ? "/ShopNow/deals" : isArrivals ? "/ShopNow/arrivals" : "/ShopNow/featured"} className="home-featured-link" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", backgroundColor: "#168fe5", color: "#fff", padding: "13px 20px", borderRadius: "8px", fontWeight: 800, textDecoration: "none", boxShadow: "0 5px 14px rgba(22,143,229,.3)" }}>View All Products →</Link>
        </div>

        <HomeFeaturedCarousel
          sectionId={`home-${section}-products`}
          title={title}
          products={featured.slice(0, 4)}
          grid
          loading={loading}
          selectedCity={selectedCity}
          cart={cart}
          onAdd={addToCart}
          onChangeQty={changeCartQuantity}
          onQuote={onQuote}
          onBuy={onBuy}
          shippingSettings={null}
          promotions={[]}
          singleAction
        />
      </div>
    </section>
  );
}
