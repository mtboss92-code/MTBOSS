// app/(meerut_keywords)/architect-company-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Architect Company in Meerut | Get a Free Quote | MTBOSS',
  description:
    'Looking for an architect company in Meerut? MTBOSS offers plans, 3D elevation, interiors and construction. Confirm availability: +91 94584 10866.',
  keywords:
    'architect company in Meerut, architecture company Meerut, architect and builder Meerut, house plan and elevation Meerut, 3D elevation Meerut, design and build Meerut, architect and interior Meerut, commercial building design Meerut, architect fees Meerut, MTBOSS architecture and interior, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/architect-company-in-meerut',
  },
  openGraph: {
    title: 'Architect Company in Meerut | Get a Free Quote | MTBOSS',
    description:
      'Looking for an architect company in Meerut? MTBOSS offers plans, 3D elevation, interiors and construction. Confirm availability: +91 94584 10866.',
    url: 'https://www.MTBOSS.in/architect-company-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-architect-company-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Architect Company in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Architect Company in Meerut | Get a Free Quote | MTBOSS',
    description:
      'Looking for an architect company in Meerut? MTBOSS offers plans, 3D elevation, interiors and construction. Confirm availability: +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-architect-company-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/architect-company-in-meerut',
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