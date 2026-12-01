// app/(rampur_keywords)/bathroom-waterproofing-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';


export const metadata = {
  title: 'Bathroom Waterproofing Rampur | Get a Free Quote | MTBOSS',
  description:
    'Bathroom waterproofing in Rampur for leaks, damp walls and ceiling seepage. Get a clear plan and written quote. Call MTBOSS +91 94584 10866.',
  keywords:
    'bathroom waterproofing Rampur, toilet waterproofing Rampur, bathroom leakage repair Rampur, bathroom seepage solution Rampur, ceiling seepage from bathroom Rampur, bathroom wall dampness Rampur, bathroom floor waterproofing Rampur, bathroom waterproofing before tiling Rampur, MTBOSS waterproofing, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/bathroom-waterproofing-rampur',
  },
  openGraph: {
    title: 'Bathroom Waterproofing Rampur | Get a Free Quote | MTBOSS',
    description:
      'Bathroom waterproofing in Rampur for leaks, damp walls and ceiling seepage. Get a clear plan and written quote. Call MTBOSS +91 94584 10866.',
    url: 'https://www.MTBOSS.in/bathroom-waterproofing-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-bathroom-waterproofing-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Bathroom Waterproofing Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Bathroom Waterproofing Rampur | Get a Free Quote | MTBOSS',
    description:
      'Bathroom waterproofing in Rampur for leaks, damp walls and ceiling seepage. Get a clear plan and written quote. Call MTBOSS +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-bathroom-waterproofing-rampur.jpg'],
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
    url: 'https://www.MTBOSS.in/bathroom-waterproofing-rampur',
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