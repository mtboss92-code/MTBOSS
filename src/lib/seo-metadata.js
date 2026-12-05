import pool from '@/lib/db';

export async function getPublishedSeo(entityType, entityId) {
  try {
    const result = await pool.query(
      `SELECT live_fields FROM seo_records
        WHERE entity_type = $1 AND entity_id = $2 AND published_at IS NOT NULL LIMIT 1`,
      [String(entityType).toUpperCase(), String(entityId)]
    );
    return result.rows[0]?.live_fields || null;
  } catch {
    return null;
  }
}

export async function getPublishedBlogSeo(slug) {
  try {
    const result = await pool.query(
      `SELECT r.live_fields FROM seo_records r
        JOIN blogs b ON b.id::text = r.entity_id
       WHERE r.entity_type = 'BLOG' AND b.slug = $1 AND r.published_at IS NOT NULL LIMIT 1`, [slug]
    );
    return result.rows[0]?.live_fields || null;
  } catch {
    return null;
  }
}

export function mergeSeoMetadata(base, seo = {}) {
  if (!seo) return base;
  const title = seo.seoTitle || base.title;
  const description = seo.metaDescription || base.description;
  const canonical = seo.canonicalUrl || base.alternates?.canonical;
  return {
    ...base,
    title,
    description,
    keywords: seo.secondaryKeywords || base.keywords,
    alternates: { ...(base.alternates || {}), canonical },
    robots: { index: seo.robotsIndex !== false, follow: seo.robotsFollow !== false },
    openGraph: {
      ...(base.openGraph || {}),
      title: seo.openGraphTitle || title,
      description: seo.openGraphDescription || description,
      url: canonical || base.openGraph?.url,
      ...(seo.openGraphImage ? { images: [{ url: seo.openGraphImage }] } : {}),
    },
    twitter: {
      ...(base.twitter || {}),
      title: seo.twitterTitle || seo.openGraphTitle || title,
      description: seo.twitterDescription || seo.openGraphDescription || description,
      ...(seo.twitterImage ? { images: [seo.twitterImage] } : {}),
    },
  };
}

