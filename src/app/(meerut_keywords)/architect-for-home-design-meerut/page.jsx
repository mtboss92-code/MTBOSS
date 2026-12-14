// app/(meerut_keywords)/architect-for-home-design-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Architect for Home Design Meerut | Plan Your Home | MTBOSS',
  description:
    'Need an architect for home design in Meerut? Learn how to review a house plan and get a written proposal from MTBOSS. Call +91 94584 10866.',
  keywords:
    'architect for home design Meerut, home design Meerut, house design Meerut, house plan Meerut, home elevation design Meerut, modern home design Meerut, duplex house design Meerut, how to review a house plan, how to choose an architect for home, MTBOSS architect, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/architect-for-home-design-in-meerut',
  },
  openGraph: {
    title: 'Architect for Home Design Meerut | Plan Your Home | MTBOSS',
    description:
      'Need an architect for home design in Meerut? Learn how to review a house plan and get a written proposal from MTBOSS. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/architect-for-home-design-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-architect-for-home-design-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Architect for Home Design in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Architect for Home Design Meerut | Plan Your Home | MTBOSS',
    description:
      'Need an architect for home design in Meerut? Learn how to review a house plan and get a written proposal from MTBOSS. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-architect-for-home-design-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/architect-for-home-design-in-meerut',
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