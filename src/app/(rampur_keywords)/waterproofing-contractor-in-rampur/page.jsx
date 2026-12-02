// app/(rampur_keywords)/waterproofing-contractor-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';


export const metadata = {
  title: 'Waterproofing Contractor Rampur | Get a Free Quote | MTBOSS',
  description:
    'Waterproofing contractor in Rampur for roofs, bathrooms, walls and tanks. Written scope, clear process, one team. Call MTBOSS +91 94584 10866.',
  keywords:
    'waterproofing contractor Rampur, waterproofing work contract Rampur, waterproofing contractor quote Rampur, waterproofing scope of work Rampur, hire waterproofing contractor Rampur, waterproofing payment schedule, waterproofing site supervision, waterproofing handover, MTBOSS waterproofing, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/waterproofing-contractor-rampur',
  },
  openGraph: {
    title: 'Waterproofing Contractor Rampur | Get a Free Quote | MTBOSS',
    description:
      'Waterproofing contractor in Rampur for roofs, bathrooms, walls and tanks. Written scope, clear process, one team. Call MTBOSS +91 94584 10866.',
    url: 'https://www.MTBOSS.in/waterproofing-contractor-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-waterproofing-contractor-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Waterproofing Contractor Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Waterproofing Contractor Rampur | Get a Free Quote | MTBOSS',
    description:
      'Waterproofing contractor in Rampur for roofs, bathrooms, walls and tanks. Written scope, clear process, one team. Call MTBOSS +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-waterproofing-contractor-rampur.jpg'],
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
    url: 'https://www.MTBOSS.in/waterproofing-contractor-rampur',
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