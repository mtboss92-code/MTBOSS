import { getSitemapEntries } from '@/lib/sitemap-xml';

export const revalidate = 60;

export default async function sitemap() {
  return getSitemapEntries();
}
