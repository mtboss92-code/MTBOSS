// app/(meerut_keywords)/best-waterproofing-company-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';




export const metadata = {
  title: 'Best Waterproofing Company Meerut | MTBOSS',
  description:
    'Looking for the best waterproofing company in Meerut? MTBOSS offers roof, terrace, bathroom, basement and wall waterproofing. Call +91 94584 10866 for a site visit.',
  keywords:
    'best waterproofing company Meerut, waterproofing contractor Meerut, roof waterproofing Meerut, terrace waterproofing Meerut, bathroom waterproofing Meerut, basement waterproofing Meerut, leakage repair Meerut, damp proofing Meerut, MTBOSS',
  alternates: {
    canonical: 'https://www.MTBOSS.in/best-waterproofing-company-meerut',
  },
  openGraph: {
    title: 'Best Waterproofing Company Meerut | MTBOSS',
    description:
      'Looking for the best waterproofing company in Meerut? MTBOSS offers roof, terrace, bathroom, basement and wall waterproofing. Call +91 94584 10866 for a site visit.',
    url: 'https://www.MTBOSS.in/best-waterproofing-company-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-best-waterproofing-company-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Best Waterproofing Company Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Best Waterproofing Company Meerut | MTBOSS',
    description:
      'Looking for the best waterproofing company in Meerut? MTBOSS offers roof, terrace, bathroom, basement and wall waterproofing. Call +91 94584 10866 for a site visit.',
    images: ['https://www.MTBOSS.in/og-best-waterproofing-company-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/best-waterproofing-company-meerut',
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