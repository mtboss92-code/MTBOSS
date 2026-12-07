// app/(meerut_keywords)/best-construction-company-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Best Construction Company in Meerut | MTBOSS Builders',
  description:
    'Searching for the best construction company in Meerut? Compare proof, quotes and process, then talk to MTBOSS for a clear plan. Call +91 94584 10866.',
  keywords:
    'best construction company in Meerut, best builders in Meerut, top construction company Meerut, best house construction company Meerut, best home builders Meerut, trusted construction company Meerut, residential construction company Meerut, commercial construction company Meerut, turnkey construction Meerut, construction cost Meerut, building contractor Meerut, design and build company Meerut, MTBOSS Meerut, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator',
  alternates: {
    canonical: 'https://www.mtboss.in/best-construction-company-in-meerut',
  },
  openGraph: {
    title: 'Best Construction Company in Meerut | MTBOSS Builders',
    description:
      'Searching for the best construction company in Meerut? Compare proof, quotes and process, then talk to MTBOSS for a clear plan. Call +91 94584 10866.',
    url: 'https://www.mtboss.in/best-construction-company-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.mtboss.in/og-best-construction-company-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Best Construction Company in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Best Construction Company in Meerut | MTBOSS Builders',
    description:
      'Searching for the best construction company in Meerut? Compare proof, quotes and process, then talk to MTBOSS for a clear plan. Call +91 94584 10866.',
    images: ['https://www.mtboss.in/og-best-construction-company-in-meerut.jpg'],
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
    url: 'https://www.mtboss.in/best-construction-company-in-meerut',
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