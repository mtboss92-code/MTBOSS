// app/(rampur_keywords)/home-pest-control-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Home Pest Control Rampur | Kitchen to Garden | MTBOSS',
  description:
    'Need home pest control Rampur? MTBOSS treats cockroaches, ants, termites, bed bugs, rodents and mosquitoes in houses and flats. Call +91 94584 10866.',
  keywords:
    'home pest control Rampur, house pest control Rampur, flat pest control Rampur, residential pest control Rampur, kitchen pest control Rampur, pest control for apartments Rampur, termite control for home Rampur, cockroach control for home Rampur, bed bug treatment for home Rampur, rodent control for home Rampur, mosquito control for home Rampur, pest control cost Rampur, MTBOSS Rampur, MTBOSS Moradabad, MTBOSS budget calculator',
  alternates: {
    canonical: 'https://www.MTBOSS.in/home-pest-control-rampur',
  },
  openGraph: {
    title: 'Home Pest Control Rampur | Kitchen to Garden | MTBOSS',
    description:
      'Need home pest control Rampur? MTBOSS treats cockroaches, ants, termites, bed bugs, rodents and mosquitoes in houses and flats. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/home-pest-control-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-home-pest-control-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Home Pest Control Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Home Pest Control Rampur | Kitchen to Garden | MTBOSS',
    description:
      'Need home pest control Rampur? MTBOSS treats cockroaches, ants, termites, bed bugs, rodents and mosquitoes in houses and flats. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-home-pest-control-rampur.jpg'],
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
    url: 'https://www.MTBOSS.in/home-pest-control-rampur',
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