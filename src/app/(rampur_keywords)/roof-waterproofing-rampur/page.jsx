// app/(rampur_keywords)/roof-waterproofing-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';


export const metadata = {
  title: 'Roof Waterproofing Rampur | Get a Free Quote | MTBOSS',
  description:
    'Roof waterproofing in Rampur for terraces, slabs and parapets. Stop leaks with a clear plan and written quote. Call MTBOSS +91 94584 10866.',
  keywords:
    'roof waterproofing Rampur, terrace waterproofing Rampur, roof leakage repair Rampur, slab waterproofing Rampur, terrace leakage solution Rampur, parapet waterproofing Rampur, roof crack repair Rampur, roof treatment before monsoon Rampur, MTBOSS waterproofing, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/roof-waterproofing-rampur',
  },
  openGraph: {
    title: 'Roof Waterproofing Rampur | Get a Free Quote | MTBOSS',
    description:
      'Roof waterproofing in Rampur for terraces, slabs and parapets. Stop leaks with a clear plan and written quote. Call MTBOSS +91 94584 10866.',
    url: 'https://www.MTBOSS.in/roof-waterproofing-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-roof-waterproofing-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Roof Waterproofing Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Roof Waterproofing Rampur | Get a Free Quote | MTBOSS',
    description:
      'Roof waterproofing in Rampur for terraces, slabs and parapets. Stop leaks with a clear plan and written quote. Call MTBOSS +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-roof-waterproofing-rampur.jpg'],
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
    url: 'https://www.MTBOSS.in/roof-waterproofing-rampur',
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