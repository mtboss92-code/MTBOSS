// app/(meerut_keywords)/basement-waterproofing-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';




export const metadata = {
  title: 'Basement Waterproofing Meerut | Seepage Control | MTBOSS',
  description:
    'Basement dampness or seepage in Meerut? MTBOSS offers basement waterproofing with source tracing, tested systems and a clear quote. Call +91 94584 10866 today.',
  keywords:
    'basement waterproofing Meerut, basement seepage treatment Meerut, basement leakage repair Meerut, underground waterproofing Meerut, parking basement waterproofing Meerut, foundation waterproofing Meerut, waterproofing contractor Meerut, MTBOSS',
  alternates: {
    canonical: 'https://www.MTBOSS.in/basement-waterproofing-meerut',
  },
  openGraph: {
    title: 'Basement Waterproofing Meerut | Seepage Control | MTBOSS',
    description:
      'Basement dampness or seepage in Meerut? MTBOSS offers basement waterproofing with source tracing, tested systems and a clear quote. Call +91 94584 10866 today.',
    url: 'https://www.MTBOSS.in/basement-waterproofing-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-basement-waterproofing-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Basement Waterproofing Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Basement Waterproofing Meerut | Seepage Control | MTBOSS',
    description:
      'Basement dampness or seepage in Meerut? MTBOSS offers basement waterproofing with source tracing, tested systems and a clear quote. Call +91 94584 10866 today.',
    images: ['https://www.MTBOSS.in/og-basement-waterproofing-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/basement-waterproofing-meerut',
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