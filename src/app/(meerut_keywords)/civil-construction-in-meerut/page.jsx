// app/(meerut_keywords)/civil-construction-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Civil Construction in Meerut | Contractor Guide | MTBOSS',
  description:
    'Looking for civil construction in Meerut? Learn contract types, BOQ checks and stage payments, then get a written proposal from MTBOSS. Call +91 94584 10866.',
  keywords:
    'civil construction in Meerut, civil contractor Meerut, civil work Meerut, RCC construction Meerut, building construction Meerut, commercial construction Meerut, boundary wall construction Meerut, civil construction cost Meerut, BOQ for construction, how to choose civil contractor, MTBOSS construction, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/civil-construction-in-meerut',
  },
  openGraph: {
    title: 'Civil Construction in Meerut | Contractor Guide | MTBOSS',
    description:
      'Looking for civil construction in Meerut? Learn contract types, BOQ checks and stage payments, then get a written proposal from MTBOSS. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/civil-construction-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-civil-construction-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Civil Construction in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Civil Construction in Meerut | Contractor Guide | MTBOSS',
    description:
      'Looking for civil construction in Meerut? Learn contract types, BOQ checks and stage payments, then get a written proposal from MTBOSS. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-civil-construction-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/civil-construction-in-meerut',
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