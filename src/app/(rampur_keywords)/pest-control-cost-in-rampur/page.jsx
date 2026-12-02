// app/(rampur_keywords)/pest-control-cost-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Pest Control Cost Rampur | Get a Clear Quote | MTBOSS',
  description:
    'Wondering about pest control cost Rampur? MTBOSS gives itemised quotes after inspection, with no guesswork. Call +91 94584 10866.',
  keywords:
    'pest control cost Rampur, pest control charges Rampur, pest control price Rampur, pest control rates Rampur, termite control cost Rampur, cockroach control cost Rampur, bed bug treatment cost Rampur, rodent control cost Rampur, mosquito control cost Rampur, pest control quote Rampur, home pest control cost Rampur, pest control services Rampur, MTBOSS Rampur, MTBOSS Moradabad, MTBOSS budget calculator',
  alternates: {
    canonical: 'https://www.MTBOSS.in/pest-control-cost-rampur',
  },
  openGraph: {
    title: 'Pest Control Cost Rampur | Get a Clear Quote | MTBOSS',
    description:
      'Wondering about pest control cost Rampur? MTBOSS gives itemised quotes after inspection, with no guesswork. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/pest-control-cost-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-pest-control-cost-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Pest Control Cost Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Pest Control Cost Rampur | Get a Clear Quote | MTBOSS',
    description:
      'Wondering about pest control cost Rampur? MTBOSS gives itemised quotes after inspection, with no guesswork. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-pest-control-cost-rampur.jpg'],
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
    url: 'https://www.MTBOSS.in/pest-control-cost-rampur',
    telephone: '+91-9458410866',
    email: 'inquiry@mtboss.in',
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