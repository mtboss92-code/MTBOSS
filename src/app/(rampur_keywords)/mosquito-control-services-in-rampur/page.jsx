// app/(rampur_keywords)/mosquito-control-services-rampur/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Mosquito Control Services Rampur | Home & Society | MTBOSS',
  description:
    'Need mosquito control services Rampur? MTBOSS offers inspection-led treatment for homes, societies, shops and event venues. Call +91 94584 10866.',
  keywords:
    'mosquito control services Rampur, mosquito control Rampur, mosquito fogging Rampur, mosquito treatment for home Rampur, anti-mosquito treatment Rampur, mosquito control for society Rampur, garden mosquito control Rampur, mosquito larvae treatment Rampur, mosquito control cost Rampur, pest control Rampur, MTBOSS Rampur, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator, mosquito control quote Rampur',
  alternates: {
    canonical: 'https://www.MTBOSS.in/mosquito-control-services-rampur',
  },
  openGraph: {
    title: 'Mosquito Control Services Rampur | Home & Society | MTBOSS',
    description:
      'Need mosquito control services Rampur? MTBOSS offers inspection-led treatment for homes, societies, shops and event venues. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/mosquito-control-services-rampur',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-mosquito-control-services-rampur.jpg',
        width: 1200,
        height: 630,
        alt: 'Mosquito Control Services Rampur - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mosquito Control Services Rampur | Home & Society | MTBOSS',
    description:
      'Need mosquito control services Rampur? MTBOSS offers inspection-led treatment for homes, societies, shops and event venues. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-mosquito-control-services-rampur.jpg'],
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
    url: 'https://www.MTBOSS.in/mosquito-control-services-rampur',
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