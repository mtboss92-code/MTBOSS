// app/(meerut_keywords)/interior-designer-for-home-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Interior Designer for Home in Meerut | Full Home | MTBOSS',
  description:
    'Looking for an interior designer for your home in Meerut? Compare quotes and get a written proposal from MTBOSS. Call +91 94584 10866.',
  keywords:
    'interior designer for home in Meerut, home interior designer Meerut, full home interior Meerut, 2 BHK interior Meerut, 3 BHK interior Meerut, villa interior Meerut, modular kitchen Meerut, wardrobe design Meerut, home renovation Meerut, home interior cost Meerut, how to choose home interior designer, MTBOSS interior, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/interior-designer-for-home-in-meerut',
  },
  openGraph: {
    title: 'Interior Designer for Home in Meerut | Full Home | MTBOSS',
    description:
      'Looking for an interior designer for your home in Meerut? Compare quotes and get a written proposal from MTBOSS. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/interior-designer-for-home-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-interior-designer-for-home-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Interior Designer for Home in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Interior Designer for Home in Meerut | Full Home | MTBOSS',
    description:
      'Looking for an interior designer for your home in Meerut? Compare quotes and get a written proposal from MTBOSS. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-interior-designer-for-home-in-meerut.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function Page() {
  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'GeneralContractor',
    name: 'MTBOSS Construction Private Limited',
    url: 'https://www.MTBOSS.in/interior-designer-for-home-in-meerut',
    telephone: '+91-9458410866',
    email: 'inquiry@mtboss.in',
    address: {
      '@type': 'PostalAddress',
      streetAddress:
        "Harthala Kanth Road, Behind Kr Collection, near Domino's",
      addressLocality: 'Moradabad',
      addressRegion: 'Uttar Pradesh',
      addressCountry: 'IN',
    },
    areaServed: {
      '@type': 'City',
      name: 'Meerut',
    },
    priceRange: '₹₹',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      <Banner />
      <Content />
      <QuickServices />
      <Services />
      <CalculatorCTA />
    </>
  );
}