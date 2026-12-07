// app/(meerut_keywords)/construction-company-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Construction Company in Meerut | Home Builders | MTBOSS',
  description:
    'Looking for a construction company in Meerut? MTBOSS plans and builds homes, villas and shops with clear quotes. Call +91 94584 10866 for a free quote.',
  keywords:
    'construction company in Meerut, construction companies in Meerut, house construction Meerut, home builders Meerut, residential construction Meerut, commercial construction Meerut, villa construction Meerut, duplex house construction Meerut, turnkey construction Meerut, building contractor Meerut, renovation contractor Meerut, construction cost Meerut, MTBOSS Meerut, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator',
  alternates: {
    canonical: 'https://www.mtboss.in/construction-company-in-meerut',
  },
  openGraph: {
    title: 'Construction Company in Meerut | Home Builders | MTBOSS',
    description:
      'Looking for a construction company in Meerut? MTBOSS plans and builds homes, villas and shops with clear quotes. Call +91 94584 10866 for a free quote.',
    url: 'https://www.mtboss.in/construction-company-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.mtboss.in/og-construction-company-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Construction Company in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Construction Company in Meerut | Home Builders | MTBOSS',
    description:
      'Looking for a construction company in Meerut? MTBOSS plans and builds homes, villas and shops with clear quotes. Call +91 94584 10866 for a free quote.',
    images: ['https://www.mtboss.in/og-construction-company-in-meerut.jpg'],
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
    url: 'https://www.mtboss.in/construction-company-in-meerut',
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