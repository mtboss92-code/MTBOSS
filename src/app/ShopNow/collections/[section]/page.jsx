"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useShopCatalogue } from "@/hooks/useShopCatalogue";

const titles = {
  featured: "Featured Products",
  deals: "Deals on Materials",
  trending: "Trending Materials",
};

export default function MobileCollectionPage() {
  const { section } = useParams();
  const title = titles[section];
  const { products, loading, loadingMore, error, pagination, loadMore, reload } = useShopCatalogue({
    enabled: Boolean(title),
    pageSize: 24,
    filters: section === "trending" ? { sort: "featured" } : { section, sort: "featured" },
  });

  if (!title) return <main className="p-4"><Link href="/ShopNow">Back to Shop Now</Link><p>Collection not found.</p></main>;

  return (
    <main className="mx-auto max-w-5xl p-4">
      <Link href="/ShopNow" className="inline-flex min-h-11 items-center text-blue-600">Back to Shop Now</Link>
      <h1 className="mb-4 text-2xl font-bold">{title}</h1>
      {loading && <p role="status">Loading products…</p>}
      {error && <div role="alert"><p>{error}</p><button type="button" className="min-h-11 text-blue-600" onClick={reload}>Try again</button></div>}
      {!loading && !error && products.length === 0 && <p>No products available in this collection.</p>}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {products.map((product) => (
          <Link key={product.id} href={`/ShopNow/${product.product_id || product.id}`} className="min-w-0 rounded-xl border border-slate-200 p-3">
            {product.image_url && (
              /* Product images may come from supplier URLs. */
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.image_url} alt={product.name} loading="lazy" className="mb-3 aspect-square w-full object-contain" />
            )}
            <h2 className="break-words text-sm font-semibold">{product.name}</h2>
            <p className="mt-2 font-bold">{product.price > 0 ? `₹${Number(product.price).toLocaleString("en-IN")}` : "Request price"}</p>
          </Link>
        ))}
      </div>
      {pagination.hasNextPage && <button type="button" onClick={loadMore} disabled={loadingMore} className="mt-5 min-h-11 rounded-lg bg-blue-600 px-5 text-white disabled:opacity-60">{loadingMore ? "Loading…" : "Load more products"}</button>}
    </main>
  );
}
