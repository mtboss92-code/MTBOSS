// app/(rampur_keywords)/waterproofing-near-me-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';


export const metadata = {
  title: 'Waterproofing Near Me Rampur | Call MTBOSS | Free Quote',
  description:
    'Looking for waterproofing near you in Rampur? Send photos on WhatsApp, get an inspection plan and written quote. Call MTBOSS +91 94584 10866.',
  keywords:
    'waterproofing near me Rampur, waterproofing service near me, leakage repair near me Rampur, roof leakage repair near me Rampur, bathroom leakage repair near me Rampur, waterproofing contractor near Rampur, local waterproofing company Rampur, urgent leak repair Rampur, MTBOSS waterproofing, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/waterproofing-near-me-rampur',
  },
  openGraph: {
    title: 'Waterproofing Near Me Rampur | Call MTBOSS | Free Quote',
    description:
      'Looking for waterproofing near you in Rampur? Send photos on WhatsApp, get an inspection plan and written quote. Call MTBOSS +91 94584 10866.',
    url: 'https://www.MTBOSS.in/waterproofing-near-me-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-waterproofing-near-me-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Waterproofing Near Me Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Waterproofing Near Me Rampur | Call MTBOSS | Free Quote',
    description:
      'Looking for waterproofing near you in Rampur? Send photos on WhatsApp, get an inspection plan and written quote. Call MTBOSS +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-waterproofing-near-me-rampur.jpg'],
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
    url: 'https://www.MTBOSS.in/waterproofing-near-me-rampur',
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