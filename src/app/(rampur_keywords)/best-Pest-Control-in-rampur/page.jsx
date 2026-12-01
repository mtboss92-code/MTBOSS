// app/(rampur_keywords)/best-pest-control-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Best Pest Control Rampur | Book Inspection | MTBOSS',
  description:
    'Looking for the best pest control Rampur? MTBOSS treats cockroaches, termites, bed bugs and rodents after inspection. Call +91 94584 10866.',
  keywords:
    'best pest control Rampur, pest control services Rampur, home pest control Rampur, termite control Rampur, cockroach control Rampur, bed bug treatment Rampur, rodent control Rampur, mosquito control Rampur, office pest control Rampur, pest control cost Rampur, pest control near me Rampur, MTBOSS Rampur, MTBOSS Moradabad, MTBOSS Bareilly, pest control quote Rampur',
  alternates: {
    canonical: 'https://www.MTBOSS.in/best-pest-control-rampur',
  },
  openGraph: {
    title: 'Best Pest Control Rampur | Book Inspection | MTBOSS',
    description:
      'Looking for the best pest control Rampur? MTBOSS treats cockroaches, termites, bed bugs and rodents after inspection. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/best-pest-control-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-best-pest-control-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Best Pest Control Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Best Pest Control Rampur | Book Inspection | MTBOSS',
    description:
      'Looking for the best pest control Rampur? MTBOSS treats cockroaches, termites, bed bugs and rodents after inspection. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-best-pest-control-rampur.jpg'],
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
    url: 'https://www.MTBOSS.in/best-pest-control-rampur',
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