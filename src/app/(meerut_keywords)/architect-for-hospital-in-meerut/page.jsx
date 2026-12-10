// app/(meerut_keywords)/architect-for-hospital-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Architect for Hospital in Meerut | Hospital Design | MTBOSS',
  description:
    'Looking for an architect for a hospital in Meerut? MTBOSS plans hospital layout, design, interiors and construction. Share your plot and get a written quote.',
  keywords:
    'architect for hospital in Meerut, hospital architect Meerut, hospital design Meerut, nursing home architect Meerut, clinic design Meerut, hospital construction Meerut, hospital interior designer Meerut, hospital building plan Meerut, hospital architect near me, how to choose hospital architect, MTBOSS architect, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/architect-for-hospital-in-meerut',
  },
  openGraph: {
    title: 'Architect for Hospital in Meerut | Hospital Design | MTBOSS',
    description:
      'Looking for an architect for a hospital in Meerut? MTBOSS plans hospital layout, design, interiors and construction. Share your plot and get a written quote.',
    url: 'https://www.MTBOSS.in/architect-for-hospital-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-architect-for-hospital-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Architect for Hospital in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Architect for Hospital in Meerut | Hospital Design | MTBOSS',
    description:
      'Looking for an architect for a hospital in Meerut? MTBOSS plans hospital layout, design, interiors and construction. Share your plot and get a written quote.',
    images: ['https://www.MTBOSS.in/og-architect-for-hospital-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/architect-for-hospital-in-meerut',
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