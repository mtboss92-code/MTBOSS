// app/(meerut_keywords)/waterproofing-services-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';




export const metadata = {
  title: 'Waterproofing Services in Meerut | Leak-Free Homes | MTBOSS',
  description:
    'Looking for waterproofing services in Meerut? Get leak inspection, roof and bathroom treatment and written quotes from MTBOSS. WhatsApp +91 94584 10866.',
  keywords:
    'waterproofing services in Meerut, waterproofing in Meerut, roof leakage solution Meerut, terrace waterproofing Meerut, bathroom leakage repair Meerut, wall dampness treatment Meerut, ceiling seepage repair Meerut, water tank waterproofing Meerut, waterproofing contractor Meerut, home waterproofing Meerut, waterproofing cost Meerut, MTBOSS Meerut, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator',
  alternates: {
    canonical: 'https://www.MTBOSS.in/waterproofing-services-in-meerut',
  },
  openGraph: {
    title: 'Waterproofing Services in Meerut | Leak-Free Homes | MTBOSS',
    description:
      'Looking for waterproofing services in Meerut? Get leak inspection, roof and bathroom treatment and written quotes from MTBOSS. WhatsApp +91 94584 10866.',
    url: 'https://www.MTBOSS.in/waterproofing-services-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-waterproofing-services-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Waterproofing Services in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Waterproofing Services in Meerut | Leak-Free Homes | MTBOSS',
    description:
      'Looking for waterproofing services in Meerut? Get leak inspection, roof and bathroom treatment and written quotes from MTBOSS. WhatsApp +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-waterproofing-services-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/waterproofing-services-in-meerut',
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