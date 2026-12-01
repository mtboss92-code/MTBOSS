// app/(rampur_keywords)/modular-kitchen-near-me-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Modular Kitchen Near Me Rampur | Site Visit | MTBOSS',
  description:
    'Searching modular kitchen near me Rampur? Book a site visit with MTBOSS for layout, 3D views and an itemised quote. Call +91 94584 10866.',
  keywords:
    'modular kitchen near me Rampur, modular kitchen shop near me Rampur, modular kitchen company Rampur, modular kitchen designer near me Rampur, modular kitchen installation Rampur, kitchen interior near me Rampur, kitchen cabinets near me Rampur, modular kitchen cost Rampur, kitchen renovation Rampur, home interior Rampur, MTBOSS Rampur, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator, modular kitchen quote Rampur',
  alternates: {
    canonical: 'https://www.MTBOSS.in/modular-kitchen-near-me-rampur',
  },
  openGraph: {
    title: 'Modular Kitchen Near Me Rampur | Site Visit | MTBOSS',
    description:
      'Searching modular kitchen near me Rampur? Book a site visit with MTBOSS for layout, 3D views and an itemised quote. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/modular-kitchen-near-me-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-modular-kitchen-near-me-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Modular Kitchen Near Me Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Modular Kitchen Near Me Rampur | Site Visit | MTBOSS',
    description:
      'Searching modular kitchen near me Rampur? Book a site visit with MTBOSS for layout, 3D views and an itemised quote. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-modular-kitchen-near-me-rampur.jpg'],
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
    name: 'Modular Kitchen Design and Installation',
    url: 'https://www.MTBOSS.in/modular-kitchen-near-me-rampur',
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