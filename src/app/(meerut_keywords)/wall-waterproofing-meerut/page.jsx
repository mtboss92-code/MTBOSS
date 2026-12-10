// app/(meerut_keywords)/wall-waterproofing-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Wall Waterproofing Meerut | Damp Wall Treatment | MTBOSS',
  description:
    'Wall waterproofing in Meerut for seepage, damp walls and peeling paint. Find the cause, get a written quote. Call MTBOSS +91 94584 10866.',
  keywords:
    'wall waterproofing Meerut, damp wall treatment Meerut, wall seepage solution Meerut, external wall waterproofing Meerut, rising damp treatment Meerut, wall dampness repair Meerut, peeling paint on wall Meerut, efflorescence on wall Meerut, shared wall dampness Meerut, MTBOSS waterproofing, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/wall-waterproofing-meerut',
  },
  openGraph: {
    title: 'Wall Waterproofing Meerut | Damp Wall Treatment | MTBOSS',
    description:
      'Wall waterproofing in Meerut for seepage, damp walls and peeling paint. Find the cause, get a written quote. Call MTBOSS +91 94584 10866.',
    url: 'https://www.MTBOSS.in/wall-waterproofing-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-wall-waterproofing-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Wall Waterproofing Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Wall Waterproofing Meerut | Damp Wall Treatment | MTBOSS',
    description:
      'Wall waterproofing in Meerut for seepage, damp walls and peeling paint. Find the cause, get a written quote. Call MTBOSS +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-wall-waterproofing-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/wall-waterproofing-meerut',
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