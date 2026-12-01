// app/(rampur_keywords)/best-modular-kitchen-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Best Modular Kitchen Rampur | Quality Design | MTBOSS',
  description:
    'Looking for the best modular kitchen Rampur? MTBOSS plans durable, storage-smart kitchens with 3D views and clear costs. Call +91 94584 10866.',
  keywords:
    'best modular kitchen Rampur, best modular kitchen design Rampur, modular kitchen designer Rampur, modular kitchen company Rampur, modular kitchen quality Rampur, modular kitchen cabinets Rampur, kitchen interior Rampur, modular kitchen cost Rampur, modular kitchen for Indian cooking Rampur, kitchen renovation Rampur, home interior Rampur, MTBOSS Rampur, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator',
  alternates: {
    canonical: 'https://www.MTBOSS.in/best-modular-kitchen-rampur',
  },
  openGraph: {
    title: 'Best Modular Kitchen Rampur | Quality Design | MTBOSS',
    description:
      'Looking for the best modular kitchen Rampur? MTBOSS plans durable, storage-smart kitchens with 3D views and clear costs. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/best-modular-kitchen-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-best-modular-kitchen-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Best Modular Kitchen Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Best Modular Kitchen Rampur | Quality Design | MTBOSS',
    description:
      'Looking for the best modular kitchen Rampur? MTBOSS plans durable, storage-smart kitchens with 3D views and clear costs. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-best-modular-kitchen-rampur.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function Page() {
  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Best Modular Kitchen Design and Installation',
    url: 'https://www.MTBOSS.in/best-modular-kitchen-rampur',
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
      name: 'Rampur',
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