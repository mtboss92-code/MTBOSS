import BlogListing from './BlogListing';
import { listPublishedBlogs } from '@/lib/blogs-public';

export const revalidate = 60;

export const metadata = {
  title: 'Construction & Real Estate Insights',
  description: 'Expert construction cost guides, material testing checklists, property due diligence, and architecture articles from MTBOSS.',
  alternates: { canonical: `${(process.env.NEXT_PUBLIC_APP_URL || 'https://MTBOSS.in').replace(/\/$/, '')}/blog` },
};

export default async function BlogListingPage({ searchParams }) {
  const params = await searchParams;
  const result = await listPublishedBlogs({
    page: 1,
    limit: 24,
    category: params?.category || '',
    search: params?.search || '',
    tag: params?.tag || '',
  });
  return <BlogListing initialBlogs={result.data} pagination={result.pagination} initialTag={params?.tag || ''} />;
}
