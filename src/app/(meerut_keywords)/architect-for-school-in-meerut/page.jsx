// app/(meerut_keywords)/architect-for-school-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Architect for School in Meerut | Get a Free Quote | MTBOSS',
  description:
    'Planning a school in Meerut? Get safe campus layouts, classroom planning and a clear estimate. Confirm availability: MTBOSS +91 94584 10866.',
  keywords:
    'architect for school in Meerut, school building design Meerut, school architect Meerut, school building plan Meerut, play school design Meerut, coaching institute design Meerut, college building design Meerut, educational building architect Meerut, school construction Meerut, MTBOSS architecture and interior, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/architect-for-school-in-meerut',
  },
  openGraph: {
    title: 'Architect for School in Meerut | Get a Free Quote | MTBOSS',
    description:
      'Planning a school in Meerut? Get safe campus layouts, classroom planning and a clear estimate. Confirm availability: MTBOSS +91 94584 10866.',
    url: 'https://www.MTBOSS.in/architect-for-school-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-architect-for-school-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Architect for School in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Architect for School in Meerut | Get a Free Quote | MTBOSS',
    description:
      'Planning a school in Meerut? Get safe campus layouts, classroom planning and a clear estimate. Confirm availability: MTBOSS +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-architect-for-school-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/architect-for-school-in-meerut',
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