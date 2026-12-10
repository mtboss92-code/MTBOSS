// app/(meerut_keywords)/architect-for-hotel-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Architect for Hotel in Meerut | Hotel Design | MTBOSS',
  description:
    'Looking for an architect for a hotel in Meerut? MTBOSS plans hotel layout, design, interiors and construction. Share your plot and get a written quote.',
  keywords:
    'architect for hotel in Meerut, hotel architect Meerut, hotel design Meerut, hotel construction Meerut, hotel interior designer Meerut, banquet and hotel architect Meerut, hotel building plan Meerut, hotel architect near me, how to choose hotel architect, MTBOSS architect, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/architect-for-hotel-in-meerut',
  },
  openGraph: {
    title: 'Architect for Hotel in Meerut | Hotel Design | MTBOSS',
    description:
      'Looking for an architect for a hotel in Meerut? MTBOSS plans hotel layout, design, interiors and construction. Share your plot and get a written quote.',
    url: 'https://www.MTBOSS.in/architect-for-hotel-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-architect-for-hotel-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Architect for Hotel in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Architect for Hotel in Meerut | Hotel Design | MTBOSS',
    description:
      'Looking for an architect for a hotel in Meerut? MTBOSS plans hotel layout, design, interiors and construction. Share your plot and get a written quote.',
    images: ['https://www.MTBOSS.in/og-architect-for-hotel-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/architect-for-hotel-in-meerut',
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