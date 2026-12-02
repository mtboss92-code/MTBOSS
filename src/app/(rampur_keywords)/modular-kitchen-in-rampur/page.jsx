// app/(rampur_keywords)/modular-kitchen-in-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Modular Kitchen in Rampur | Design & Installation | MTBOSS',
  description:
    'Planning a modular kitchen in Rampur? MTBOSS designs storage-smart kitchens with 3D views and clear costs. Call +91 94584 10866.',
  keywords:
    'modular kitchen in Rampur, modular kitchen design Rampur, modular kitchen price Rampur, modular kitchen cost Rampur, L shaped modular kitchen Rampur, U shaped modular kitchen Rampur, parallel kitchen design Rampur, kitchen cabinets Rampur, kitchen interior Rampur, small modular kitchen Rampur, kitchen renovation Rampur, home interior Rampur, MTBOSS Rampur, MTBOSS Moradabad, MTBOSS budget calculator',
  alternates: {
    canonical: 'https://www.MTBOSS.in/modular-kitchen-in-rampur',
  },
  openGraph: {
    title: 'Modular Kitchen in Rampur | Design & Installation | MTBOSS',
    description:
      'Planning a modular kitchen in Rampur? MTBOSS designs storage-smart kitchens with 3D views and clear costs. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/modular-kitchen-in-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-modular-kitchen-in-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Modular Kitchen in Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Modular Kitchen in Rampur | Design & Installation | MTBOSS',
    description:
      'Planning a modular kitchen in Rampur? MTBOSS designs storage-smart kitchens with 3D views and clear costs. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-modular-kitchen-in-rampur.jpg'],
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
    name: 'Modular Kitchen Design and Installation',
    url: 'https://www.MTBOSS.in/modular-kitchen-in-rampur',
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