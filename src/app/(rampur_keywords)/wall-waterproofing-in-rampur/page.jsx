// app/(rampur_keywords)/wall-waterproofing-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';


export const metadata = {
  title: 'Wall Waterproofing Rampur | Damp Wall Treatment | MTBOSS',
  description:
    'Wall waterproofing in Rampur for seepage, damp walls and peeling paint. Find the cause, get a written quote. Call MTBOSS +91 94584 10866.',
  keywords:
    'wall waterproofing Rampur, damp wall treatment Rampur, wall seepage solution Rampur, external wall waterproofing Rampur, rising damp treatment Rampur, wall dampness repair Rampur, peeling paint on wall Rampur, efflorescence on wall Rampur, wall crack repair Rampur, MTBOSS waterproofing, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/wall-waterproofing-rampur',
  },
  openGraph: {
    title: 'Wall Waterproofing Rampur | Damp Wall Treatment | MTBOSS',
    description:
      'Wall waterproofing in Rampur for seepage, damp walls and peeling paint. Find the cause, get a written quote. Call MTBOSS +91 94584 10866.',
    url: 'https://www.MTBOSS.in/wall-waterproofing-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-wall-waterproofing-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Wall Waterproofing Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Wall Waterproofing Rampur | Damp Wall Treatment | MTBOSS',
    description:
      'Wall waterproofing in Rampur for seepage, damp walls and peeling paint. Find the cause, get a written quote. Call MTBOSS +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-wall-waterproofing-rampur.jpg'],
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
    url: 'https://www.MTBOSS.in/wall-waterproofing-rampur',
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