// app/(rampur_keywords)/modular-kitchen-cost-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Modular Kitchen Cost Rampur | Get a Clear Quote | MTBOSS',
  description:
    'Wondering about modular kitchen cost Rampur? MTBOSS gives itemised quotes after a site visit, with no guesswork. Call +91 94584 10866.',
  keywords:
    'modular kitchen cost Rampur, modular kitchen price Rampur, modular kitchen rate Rampur, modular kitchen estimate Rampur, modular kitchen budget Rampur, L shaped modular kitchen cost Rampur, small modular kitchen cost Rampur, kitchen cabinet cost Rampur, kitchen renovation cost Rampur, modular kitchen quote Rampur, home interior Rampur, MTBOSS Rampur, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator',
  alternates: {
    canonical: 'https://www.MTBOSS.in/modular-kitchen-cost-rampur',
  },
  openGraph: {
    title: 'Modular Kitchen Cost Rampur | Get a Clear Quote | MTBOSS',
    description:
      'Wondering about modular kitchen cost Rampur? MTBOSS gives itemised quotes after a site visit, with no guesswork. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/modular-kitchen-cost-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-modular-kitchen-cost-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Modular Kitchen Cost Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Modular Kitchen Cost Rampur | Get a Clear Quote | MTBOSS',
    description:
      'Wondering about modular kitchen cost Rampur? MTBOSS gives itemised quotes after a site visit, with no guesswork. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-modular-kitchen-cost-rampur.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function Page() {
  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Modular Kitchen Cost Estimation',
    url: 'https://www.MTBOSS.in/modular-kitchen-cost-rampur',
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