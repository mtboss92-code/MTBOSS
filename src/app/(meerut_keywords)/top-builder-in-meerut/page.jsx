// app/(meerut_keywords)/top-builder-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Top Builder in Meerut | Verify Before You Hire | MTBOSS',
  description:
    'Looking for a top builder in Meerut? Check track record, quotes and site quality with our guide, then get a written proposal from MTBOSS. Call +91 94584 10866.',
  keywords:
    'top builder in Meerut, top construction company Meerut, trusted builder Meerut, reliable builder Meerut, house builder Meerut, building contractor Meerut, construction company reviews Meerut, builder track record, how to verify a builder, MTBOSS construction, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/top-builder-in-meerut',
  },
  openGraph: {
    title: 'Top Builder in Meerut | Verify Before You Hire | MTBOSS',
    description:
      'Looking for a top builder in Meerut? Check track record, quotes and site quality with our guide, then get a written proposal from MTBOSS. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/top-builder-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-top-builder-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Top Builder in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Top Builder in Meerut | Verify Before You Hire | MTBOSS',
    description:
      'Looking for a top builder in Meerut? Check track record, quotes and site quality with our guide, then get a written proposal from MTBOSS. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-top-builder-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/top-builder-in-meerut',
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