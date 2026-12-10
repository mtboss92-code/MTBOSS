// app/(meerut_keywords)/waterproofing-near-me-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Waterproofing Near Me Meerut | Call MTBOSS | Free Quote',
  description:
    'Looking for waterproofing near you in Meerut? Send photos on WhatsApp, get an inspection plan and written quote. Call MTBOSS +91 94584 10866.',
  keywords:
    'waterproofing near me Meerut, waterproofing service near me, leakage repair near me Meerut, roof leakage repair Meerut, bathroom leakage repair Meerut, flat seepage repair Meerut, waterproofing contractor near Meerut, urgent leak repair Meerut, MTBOSS waterproofing, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/waterproofing-near-me-meerut',
  },
  openGraph: {
    title: 'Waterproofing Near Me Meerut | Call MTBOSS | Free Quote',
    description:
      'Looking for waterproofing near you in Meerut? Send photos on WhatsApp, get an inspection plan and written quote. Call MTBOSS +91 94584 10866.',
    url: 'https://www.MTBOSS.in/waterproofing-near-me-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-waterproofing-near-me-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Waterproofing Near Me Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Waterproofing Near Me Meerut | Call MTBOSS | Free Quote',
    description:
      'Looking for waterproofing near you in Meerut? Send photos on WhatsApp, get an inspection plan and written quote. Call MTBOSS +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-waterproofing-near-me-meerut.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function Page() {
  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'GeneralContractor',
    name: 'MTBOSS Construction Private Limited',
    url: 'https://www.MTBOSS.in/waterproofing-near-me-meerut',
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
      name: 'Meerut',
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