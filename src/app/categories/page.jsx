import HomeShopCategories from "@/app/components/home/HomeShopCategories";
import Link from "next/link";

export const metadata = { title: "Shop by Category | MTBOSS" };

export default function CategoriesPage() {
  return <main style={{ minHeight: "100vh", padding: "32px 24px" }}><div style={{ maxWidth: 1280, margin: "0 auto" }}><Link href="/" style={{ color: "#168fe5", fontWeight: 800 }}>? Home</Link><HomeShopCategories all /></div></main>;
}
