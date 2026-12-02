// app/(rampur_keywords)/best-waterproofing-company-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';


export const metadata = {
  title: 'Best Waterproofing Company Rampur | How to Choose | MTBOSS',
  description:
    'Looking for the best waterproofing company in Rampur? Learn how to choose, what to ask and get a clear quote from MTBOSS. Call +91 94584 10866.',
  keywords:
    'best waterproofing company Rampur, waterproofing contractor Rampur, roof waterproofing company Rampur, leakage repair company Rampur, bathroom waterproofing contractor Rampur, waterproofing quote Rampur, waterproofing warranty Rampur, how to choose waterproofing contractor, MTBOSS waterproofing, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/best-waterproofing-company-rampur',
  },
  openGraph: {
    title: 'Best Waterproofing Company Rampur | How to Choose | MTBOSS',
    description:
      'Looking for the best waterproofing company in Rampur? Learn how to choose, what to ask and get a clear quote from MTBOSS. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/best-waterproofing-company-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-best-waterproofing-company-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Best Waterproofing Company Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Best Waterproofing Company Rampur | How to Choose | MTBOSS',
    description:
      'Looking for the best waterproofing company in Rampur? Learn how to choose, what to ask and get a clear quote from MTBOSS. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-best-waterproofing-company-rampur.jpg'],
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
    url: 'https://www.MTBOSS.in/best-waterproofing-company-rampur',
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