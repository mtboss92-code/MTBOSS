// app/(meerut_keywords)/top-construction-company-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Top Construction Company Meerut | Homes & Shops | MTBOSS',
  description:
    'Want a top construction company in Meerut? MTBOSS plans, designs and builds homes and shops with itemised quotes. Call +91 94584 10866 for a free quote.',
  keywords:
    'top construction company Meerut, top construction companies in Meerut, leading construction company Meerut, reliable builders Meerut, professional builders Meerut, house construction company Meerut, residential builders Meerut, commercial builders Meerut, duplex construction Meerut, villa construction Meerut, turnkey builders Meerut, construction cost Meerut, MTBOSS Meerut, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator',
  alternates: {
    canonical: 'https://www.mtboss.in/top-construction-company-meerut',
  },
  openGraph: {
    title: 'Top Construction Company Meerut | Homes & Shops | MTBOSS',
    description:
      'Want a top construction company in Meerut? MTBOSS plans, designs and builds homes and shops with itemised quotes. Call +91 94584 10866 for a free quote.',
    url: 'https://www.mtboss.in/top-construction-company-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.mtboss.in/og-top-construction-company-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Top Construction Company Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Top Construction Company Meerut | Homes & Shops | MTBOSS',
    description:
      'Want a top construction company in Meerut? MTBOSS plans, designs and builds homes and shops with itemised quotes. Call +91 94584 10866 for a free quote.',
    images: ['https://www.mtboss.in/og-top-construction-company-meerut.jpg'],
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
    url: 'https://www.mtboss.in/top-construction-company-meerut',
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