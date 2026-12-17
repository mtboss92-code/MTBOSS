import { permanentRedirect } from 'next/navigation';
import { seoPagePath } from '@/lib/seo-landing-page';

export default async function LandingPage({ params }) {
  const { slug } = await params;
  permanentRedirect(seoPagePath(slug));
}
