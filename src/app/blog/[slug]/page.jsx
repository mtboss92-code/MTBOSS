import { notFound } from 'next/navigation';
import BlogArticle from '../BlogArticle';
import { getPublishedBlogBySlug } from '@/lib/blogs-public';
import { getPublishedBlogSeo, mergeSeoMetadata } from '@/lib/seo-metadata';
import '../blog.css';

export const revalidate = 60;

function isoTimestamp(value) {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const found = await getPublishedBlogBySlug(slug);
  if (!found?.blog) return { title: 'Blog Article', description: 'Read the latest construction and real estate insights on MTBOSS.' };
  const blog = found.blog;
  const origin = (process.env.NEXT_PUBLIC_APP_URL || 'https://MTBOSS.in').replace(/\/$/, '');
  const url = blog.canonical_url || `${origin}/blog/${blog.slug}`;
  const title = blog.meta_title || blog.title;
  const description = blog.meta_description || blog.excerpt;
  const image = blog.og_image_url || blog.cover_image || `${origin}/images/banners/construction.jpg`;
  const baseMetadata = {
    title: { absolute: title },
    description,
    keywords: blog.meta_keywords ? String(blog.meta_keywords).split(',').map((item) => item.trim()) : undefined,
    alternates: { canonical: url },
    robots: { index: blog.robots_index !== false, follow: blog.robots_follow !== false },
    openGraph: {
      title: blog.og_title || title,
      description: blog.og_description || description,
      url,
      siteName: 'MTBOSS Construction Private Limited',
      images: [{ url: image, width: 1200, height: 630, alt: blog.featured_image_alt || blog.title }],
      type: 'article',
      publishedTime: isoTimestamp(blog.publish_date || blog.created_at),
      authors: [blog.author_name || 'MTBOSS Editorial'],
    },
    twitter: { card: 'summary_large_image', title: blog.og_title || title, description: blog.og_description || description, images: [image] },
  };
  const metadata = mergeSeoMetadata(baseMetadata, await getPublishedBlogSeo(slug));
  const resolvedTitle = typeof metadata.title === 'string' ? metadata.title : metadata.title?.absolute || title;
  return { ...metadata, title: { absolute: resolvedTitle } };
}

export default async function BlogDetailPage({ params }) {
  const { slug } = await params;
  const found = await getPublishedBlogBySlug(slug, { countView: true });
  if (!found?.blog) notFound();
  return <BlogArticle blog={found.blog} related={found.related} />;
}
