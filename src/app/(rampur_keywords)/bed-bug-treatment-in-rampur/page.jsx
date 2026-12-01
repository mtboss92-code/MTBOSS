// app/(rampur_keywords)/bed-bug-treatment-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Bed Bug Treatment Rampur | Home & Hostel | MTBOSS',
  description:
    'Need bed bug treatment Rampur? MTBOSS offers inspection-led treatment for beds, sofas, homes, hostels and hotels. Call +91 94584 10866.',
  keywords:
    'bed bug treatment Rampur, bed bug control Rampur, bed bug pest control Rampur, bed bug removal Rampur, bed bug treatment for home Rampur, bed bug treatment for hostel Rampur, mattress bed bug treatment Rampur, sofa bed bug treatment Rampur, bed bug treatment cost Rampur, pest control Rampur, MTBOSS Rampur, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator, bed bug treatment quote Rampur',
  alternates: {
    canonical: 'https://www.MTBOSS.in/bed-bug-treatment-rampur',
  },
  openGraph: {
    title: 'Bed Bug Treatment Rampur | Home & Hostel | MTBOSS',
    description:
      'Need bed bug treatment Rampur? MTBOSS offers inspection-led treatment for beds, sofas, homes, hostels and hotels. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/bed-bug-treatment-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-bed-bug-treatment-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Bed Bug Treatment Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Bed Bug Treatment Rampur | Home & Hostel | MTBOSS',
    description:
      'Need bed bug treatment Rampur? MTBOSS offers inspection-led treatment for beds, sofas, homes, hostels and hotels. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-bed-bug-treatment-rampur.jpg'],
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
    url: 'https://www.MTBOSS.in/bed-bug-treatment-rampur',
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