import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import { getPublishedSeoPageBySlug, seoPagePath } from '@/lib/seo-landing-page';
import SeoLandingPageTemplate from '@/app/components/seo-pages/SeoLandingPageTemplate';

export const revalidate = 60;

async function loadPage(slug) {
  try { return await getPublishedSeoPageBySlug(pool, slug); } catch { return null; }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = await loadPage(slug);
  if (!page) return { title: 'Page not found', robots: { index: false, follow: false } };
  const title = page.metaTitle || page.hero?.h1 || page.title;
  const description = page.metaDescription || page.shortDescription || undefined;
  const canonical = page.canonicalUrl || seoPagePath(page.slug);
  const image = page.ogImageUrl || page.featuredImageUrl || page.hero?.imageUrl;
  return {
    title,
    description,
    keywords: page.secondaryKeywords || page.focusKeyword || undefined,
    alternates: { canonical },
    robots: { index: page.robotsIndex !== false, follow: page.robotsFollow !== false },
    openGraph: { title: page.ogTitle || title, description: page.ogDescription || description, url: canonical, type: 'website', ...(image ? { images: [{ url: image }] } : {}) },
    twitter: {
      card: 'summary_large_image', title: page.twitterTitle || page.ogTitle || title, description: page.twitterDescription || page.ogDescription || description,
      ...(page.twitterImageUrl || image ? { images: [page.twitterImageUrl || image] } : {}),
    },
  };
}

export default async function LandingPage({ params }) {
  const { slug } = await params;
  const page = await loadPage(slug);
  if (!page) notFound();

  let relatedServices = [];
  if (page.relatedServiceIds?.length) {
    try {
      const result = await pool.query(
        `SELECT id, slug, title, description, image FROM primary_services WHERE id = ANY($1::int[]) ORDER BY COALESCE(sort_order, 0) ASC, id ASC`,
        [page.relatedServiceIds]
      );
      relatedServices = result.rows;
    } catch { relatedServices = []; }
  }

  return <SeoLandingPageTemplate page={{ ...page, relatedServices }} />;
}
