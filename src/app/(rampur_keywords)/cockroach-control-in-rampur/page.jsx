// app/(rampur_keywords)/cockroach-control-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Cockroach Control Rampur | Home & Kitchen | MTBOSS',
  description:
    'Need cockroach control Rampur? MTBOSS offers inspection-led treatment for kitchens, homes, shops and restaurants. Call +91 94584 10866.',
  keywords:
    'cockroach control Rampur, cockroach treatment Rampur, cockroach pest control Rampur, kitchen pest control Rampur, cockroach gel treatment Rampur, restaurant pest control Rampur, home pest control Rampur, cockroach control cost Rampur, cockroach control near me Rampur, pest control Rampur, MTBOSS Rampur, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator, cockroach control quote Rampur',
  alternates: {
    canonical: 'https://www.MTBOSS.in/cockroach-control-rampur',
  },
  openGraph: {
    title: 'Cockroach Control Rampur | Home & Kitchen | MTBOSS',
    description:
      'Need cockroach control Rampur? MTBOSS offers inspection-led treatment for kitchens, homes, shops and restaurants. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/cockroach-control-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-cockroach-control-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Cockroach Control Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cockroach Control Rampur | Home & Kitchen | MTBOSS',
    description:
      'Need cockroach control Rampur? MTBOSS offers inspection-led treatment for kitchens, homes, shops and restaurants. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-cockroach-control-rampur.jpg'],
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
    url: 'https://www.MTBOSS.in/cockroach-control-rampur',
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