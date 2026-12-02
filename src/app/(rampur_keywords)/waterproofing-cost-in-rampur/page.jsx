// app/(rampur_keywords)/waterproofing-cost-in-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';


export const metadata = {
  title: 'Waterproofing Cost in Rampur | Get a Clear Quote | MTBOSS',
  description:
    'Waterproofing cost in Rampur explained: what affects price, how quotes work and how to avoid hidden costs. Call MTBOSS +91 94584 10866.',
  keywords:
    'waterproofing cost in Rampur, waterproofing rate per sq ft Rampur, roof waterproofing cost Rampur, terrace waterproofing cost Rampur, bathroom waterproofing cost Rampur, waterproofing quote Rampur, waterproofing price Rampur, how much does waterproofing cost, MTBOSS waterproofing, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/waterproofing-cost-in-rampur',
  },
  openGraph: {
    title: 'Waterproofing Cost in Rampur | Get a Clear Quote | MTBOSS',
    description:
      'Waterproofing cost in Rampur explained: what affects price, how quotes work and how to avoid hidden costs. Call MTBOSS +91 94584 10866.',
    url: 'https://www.MTBOSS.in/waterproofing-cost-in-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-waterproofing-cost-in-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Waterproofing Cost in Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Waterproofing Cost in Rampur | Get a Clear Quote | MTBOSS',
    description:
      'Waterproofing cost in Rampur explained: what affects price, how quotes work and how to avoid hidden costs. Call MTBOSS +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-waterproofing-cost-in-rampur.jpg'],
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
    url: 'https://www.MTBOSS.in/waterproofing-cost-in-rampur',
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