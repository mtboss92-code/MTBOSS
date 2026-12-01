// app/(rampur_keywords)/termite-control-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Termite Control Rampur | Anti-Termite Treatment | MTBOSS',
  description:
    'Need termite control Rampur? MTBOSS offers inspection-led anti-termite treatment for homes, shops and new buildings. Call +91 94584 10866.',
  keywords:
    'termite control Rampur, anti-termite treatment Rampur, termite treatment Rampur, pre-construction termite treatment Rampur, post-construction termite control Rampur, termite inspection Rampur, wood termite treatment Rampur, termite control for home Rampur, termite control cost Rampur, pest control Rampur, MTBOSS Rampur, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator, termite control quote Rampur',
  alternates: {
    canonical: 'https://www.MTBOSS.in/termite-control-rampur',
  },
  openGraph: {
    title: 'Termite Control Rampur | Anti-Termite Treatment | MTBOSS',
    description:
      'Need termite control Rampur? MTBOSS offers inspection-led anti-termite treatment for homes, shops and new buildings. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/termite-control-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-termite-control-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Termite Control Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Termite Control Rampur | Anti-Termite Treatment | MTBOSS',
    description:
      'Need termite control Rampur? MTBOSS offers inspection-led anti-termite treatment for homes, shops and new buildings. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-termite-control-rampur.jpg'],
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
    url: 'https://www.MTBOSS.in/termite-control-rampur',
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