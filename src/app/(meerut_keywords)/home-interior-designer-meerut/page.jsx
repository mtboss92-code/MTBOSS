// app/(meerut_keywords)/home-interior-designer-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Home Interior Designer Meerut | Compare & Hire | MTBOSS',
  description:
    'Looking for a home interior designer in Meerut? Use our scorecard to compare firms, check quotes and get a written proposal from MTBOSS. Call +91 94584 10866.',
  keywords:
    'home interior designer Meerut, home interior design Meerut, interior designer near me Meerut, house interior Meerut, flat interior Meerut, bedroom interior Meerut, modular kitchen Meerut, living room interior Meerut, home interior quote Meerut, how to hire home interior designer, MTBOSS interior, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/home-interior-designer-in-meerut',
  },
  openGraph: {
    title: 'Home Interior Designer Meerut | Compare & Hire | MTBOSS',
    description:
      'Looking for a home interior designer in Meerut? Use our scorecard to compare firms, check quotes and get a written proposal from MTBOSS. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/home-interior-designer-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-home-interior-designer-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Home Interior Designer in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Home Interior Designer Meerut | Compare & Hire | MTBOSS',
    description:
      'Looking for a home interior designer in Meerut? Use our scorecard to compare firms, check quotes and get a written proposal from MTBOSS. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-home-interior-designer-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/home-interior-designer-in-meerut',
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