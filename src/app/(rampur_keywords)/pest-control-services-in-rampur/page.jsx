// app/(rampur_keywords)/pest-control-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Pest Control Services in Rampur | Get a Free Quote | MTBOSS',
  description:
    'Pest control services in Rampur for termites, cockroaches, ants and more. Safe plans, clear scope, written quote. Call MTBOSS +91 94584 10866.',
  keywords:
    'pest control services in Rampur, termite control Rampur, anti-termite treatment Rampur, cockroach control Rampur, bed bug treatment Rampur, rodent control Rampur, home pest control Rampur, office pest control Rampur, pre-construction anti-termite treatment Rampur, MTBOSS pest control, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/pest-control-rampur',
  },
  openGraph: {
    title: 'Pest Control Services in Rampur | Get a Free Quote | MTBOSS',
    description:
      'Pest control services in Rampur for termites, cockroaches, ants and more. Safe plans, clear scope, written quote. Call MTBOSS +91 94584 10866.',
    url: 'https://www.MTBOSS.in/pest-control-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-pest-control-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Pest Control Services in Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Pest Control Services in Rampur | Get a Free Quote | MTBOSS',
    description:
      'Pest control services in Rampur for termites, cockroaches, ants and more. Safe plans, clear scope, written quote. Call MTBOSS +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-pest-control-rampur.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function Page() {
  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'PestControlService',
    name: 'MTBOSS Construction Private Limited',
    url: 'https://www.MTBOSS.in/pest-control-rampur',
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