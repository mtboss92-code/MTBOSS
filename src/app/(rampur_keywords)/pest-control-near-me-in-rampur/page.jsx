// app/(rampur_keywords)/pest-control-near-me-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Pest Control Near Me Rampur | Home & Office | MTBOSS',
  description:
    'Searching pest control near me Rampur? MTBOSS handles cockroaches, termites, bed bugs, rodents and mosquitoes. Call +91 94584 10866.',
  keywords:
    'pest control near me Rampur, pest control services near me Rampur, pest control company Rampur, home pest control Rampur, office pest control Rampur, pest control for shops Rampur, termite control Rampur, cockroach control Rampur, rodent control Rampur, bed bug treatment Rampur, mosquito control Rampur, pest control cost Rampur, MTBOSS Rampur, MTBOSS Moradabad, MTBOSS budget calculator, pest control quote Rampur',
  alternates: {
    canonical: 'https://www.MTBOSS.in/pest-control-near-me-rampur',
  },
  openGraph: {
    title: 'Pest Control Near Me Rampur | Home & Office | MTBOSS',
    description:
      'Searching pest control near me Rampur? MTBOSS handles cockroaches, termites, bed bugs, rodents and mosquitoes. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/pest-control-near-me-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-pest-control-near-me-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Pest Control Near Me Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Pest Control Near Me Rampur | Home & Office | MTBOSS',
    description:
      'Searching pest control near me Rampur? MTBOSS handles cockroaches, termites, bed bugs, rodents and mosquitoes. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-pest-control-near-me-rampur.jpg'],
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
    url: 'https://www.MTBOSS.in/pest-control-near-me-rampur',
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