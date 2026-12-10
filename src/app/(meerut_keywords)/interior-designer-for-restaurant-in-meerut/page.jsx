// app/(meerut_keywords)/interior-designer-for-restaurant-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Interior Designer for Restaurant in Meerut | MTBOSS',
  description:
    'Looking for an interior designer for your restaurant in Meerut? Plan layout, kitchen flow and ambience. Get a written quote from MTBOSS. Call +91 94584 10866.',
  keywords:
    'interior designer for restaurant in Meerut, restaurant interior design Meerut, cafe interior designer Meerut, restaurant interior cost Meerut, restaurant kitchen layout Meerut, fast food interior Meerut, banquet and restaurant interior Meerut, bakery interior Meerut, how to choose restaurant interior designer, MTBOSS interior, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/interior-designer-for-restaurant-in-meerut',
  },
  openGraph: {
    title: 'Interior Designer for Restaurant in Meerut | MTBOSS',
    description:
      'Looking for an interior designer for your restaurant in Meerut? Plan layout, kitchen flow and ambience. Get a written quote from MTBOSS. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/interior-designer-for-restaurant-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-interior-designer-for-restaurant-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Interior Designer for Restaurant in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Interior Designer for Restaurant in Meerut | MTBOSS',
    description:
      'Looking for an interior designer for your restaurant in Meerut? Plan layout, kitchen flow and ambience. Get a written quote from MTBOSS. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-interior-designer-for-restaurant-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/interior-designer-for-restaurant-in-meerut',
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