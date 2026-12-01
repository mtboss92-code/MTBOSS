// app/(rampur_keywords)/waterproofing-services-in-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';


export const metadata = {
  title: 'Waterproofing Services in Rampur | Get a Free Quote | MTBOSS',
  description:
    'Waterproofing services in Rampur for roofs, bathrooms, walls and tanks. Stop leaks with a clear plan and quote. Call MTBOSS +91 94584 10866.',
  keywords:
    'waterproofing services in Rampur, roof waterproofing Rampur, terrace waterproofing Rampur, bathroom waterproofing Rampur, water tank waterproofing Rampur, wall seepage treatment Rampur, leakage repair Rampur, damp proofing Rampur, basement waterproofing Rampur, MTBOSS waterproofing, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/waterproofing-services-in-rampur',
  },
  openGraph: {
    title: 'Waterproofing Services in Rampur | Get a Free Quote | MTBOSS',
    description:
      'Waterproofing services in Rampur for roofs, bathrooms, walls and tanks. Stop leaks with a clear plan and quote. Call MTBOSS +91 94584 10866.',
    url: 'https://www.MTBOSS.in/waterproofing-services-in-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-waterproofing-services-in-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Waterproofing Services in Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Waterproofing Services in Rampur | Get a Free Quote | MTBOSS',
    description:
      'Waterproofing services in Rampur for roofs, bathrooms, walls and tanks. Stop leaks with a clear plan and quote. Call MTBOSS +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-waterproofing-services-in-rampur.jpg'],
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
    url: 'https://www.MTBOSS.in/waterproofing-services-in-rampur',
    telephone: '+91-9458410866',
    email: 'MTBOSS2016@gmail.com',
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
      name: 'Rampur',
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