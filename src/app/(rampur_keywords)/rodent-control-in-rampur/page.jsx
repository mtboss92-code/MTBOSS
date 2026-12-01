// app/(rampur_keywords)/rodent-control-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Rodent Control Rampur | Rat & Mice Treatment | MTBOSS',
  description:
    'Need rodent control Rampur? MTBOSS offers inspection-led rat and mice control for homes, shops, godowns and offices. Call +91 94584 10866.',
  keywords:
    'rodent control Rampur, rat control Rampur, mice control Rampur, rat pest control Rampur, rodent treatment Rampur, rat control for home Rampur, rodent control for godown Rampur, rodent proofing Rampur, rat control cost Rampur, pest control Rampur, MTBOSS Rampur, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator, rodent control quote Rampur',
  alternates: {
    canonical: 'https://www.MTBOSS.in/rodent-control-rampur',
  },
  openGraph: {
    title: 'Rodent Control Rampur | Rat & Mice Treatment | MTBOSS',
    description:
      'Need rodent control Rampur? MTBOSS offers inspection-led rat and mice control for homes, shops, godowns and offices. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/rodent-control-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-rodent-control-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Rodent Control Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rodent Control Rampur | Rat & Mice Treatment | MTBOSS',
    description:
      'Need rodent control Rampur? MTBOSS offers inspection-led rat and mice control for homes, shops, godowns and offices. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-rodent-control-rampur.jpg'],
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
    url: 'https://www.MTBOSS.in/rodent-control-rampur',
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