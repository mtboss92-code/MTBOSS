// app/(meerut_keywords)/terrace-waterproofing-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';




export const metadata = {
  title: 'Terrace Waterproofing Meerut | Seepage Control | MTBOSS',
  description:
    'Terrace waterproofing in Meerut by MTBOSS: leak diagnosis, slope correction, tested membrane systems and a clear written quote. Call +91 94584 10866 today.',
  keywords:
    'terrace waterproofing Meerut, terrace leakage solution Meerut, terrace waterproofing cost Meerut, terrace seepage repair Meerut, waterproofing under tiles Meerut, waterproofing contractor Meerut, best waterproofing company Meerut, MTBOSS',
  alternates: {
    canonical: 'https://www.MTBOSS.in/terrace-waterproofing-meerut',
  },
  openGraph: {
    title: 'Terrace Waterproofing Meerut | Seepage Control | MTBOSS',
    description:
      'Terrace waterproofing in Meerut by MTBOSS: leak diagnosis, slope correction, tested membrane systems and a clear written quote. Call +91 94584 10866 today.',
    url: 'https://www.MTBOSS.in/terrace-waterproofing-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-terrace-waterproofing-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Terrace Waterproofing Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Terrace Waterproofing Meerut | Seepage Control | MTBOSS',
    description:
      'Terrace waterproofing in Meerut by MTBOSS: leak diagnosis, slope correction, tested membrane systems and a clear written quote. Call +91 94584 10866 today.',
    images: ['https://www.MTBOSS.in/og-terrace-waterproofing-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/terrace-waterproofing-meerut',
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