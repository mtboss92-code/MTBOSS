// app/(meerut_keywords)/architect-for-petrol-pump-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Architect for Petrol Pump Meerut | Civil & Design | MTBOSS',
  description:
    'Planning a petrol pump in Meerut? Understand who does what, plan the canopy, buildings and drainage, and get a written quote from MTBOSS. Call +91 94584 10866.',
  keywords:
    'architect for petrol pump Meerut, petrol pump design Meerut, petrol pump construction Meerut, petrol pump civil work Meerut, fuel station building design Meerut, petrol pump canopy Meerut, petrol pump dealership construction, how to choose an architect for petrol pump, MTBOSS architect, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/architect-for-petrol-pump-in-meerut',
  },
  openGraph: {
    title: 'Architect for Petrol Pump Meerut | Civil & Design | MTBOSS',
    description:
      'Planning a petrol pump in Meerut? Understand who does what, plan the canopy, buildings and drainage, and get a written quote from MTBOSS. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/architect-for-petrol-pump-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-architect-for-petrol-pump-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Architect for Petrol Pump in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Architect for Petrol Pump Meerut | Civil & Design | MTBOSS',
    description:
      'Planning a petrol pump in Meerut? Understand who does what, plan the canopy, buildings and drainage, and get a written quote from MTBOSS. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-architect-for-petrol-pump-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/architect-for-petrol-pump-in-meerut',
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