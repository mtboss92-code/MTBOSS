// app/(meerut_keywords)/residential-architect-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Residential Architect Meerut | Home Design Guide | MTBOSS',
  description:
    'Looking for a residential architect in Meerut? See what drawings to expect, how fees work and get a written proposal from MTBOSS. Call +91 94584 10866.',
  keywords:
    'residential architect Meerut, house architect Meerut, home design Meerut, house plan Meerut, villa design Meerut, floor plan Meerut, elevation design Meerut, architect for house construction Meerut, how to choose a residential architect, MTBOSS architect, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/residential-architect-in-meerut',
  },
  openGraph: {
    title: 'Residential Architect Meerut | Home Design Guide | MTBOSS',
    description:
      'Looking for a residential architect in Meerut? See what drawings to expect, how fees work and get a written proposal from MTBOSS. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/residential-architect-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-residential-architect-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Residential Architect in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Residential Architect Meerut | Home Design Guide | MTBOSS',
    description:
      'Looking for a residential architect in Meerut? See what drawings to expect, how fees work and get a written proposal from MTBOSS. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-residential-architect-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/residential-architect-in-meerut',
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