// app/(meerut_keywords)/architect-for-office-building-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Architect for Office Building Meerut | Design & Build | MTBOSS',
  description:
    'Looking for an architect for an office building in Meerut? Plan floors, core and parking, then get a written proposal from MTBOSS. Call +91 94584 10866.',
  keywords:
    'architect for office building Meerut, office building design Meerut, office construction Meerut, commercial office design Meerut, corporate office architect Meerut, office space planning Meerut, office building elevation Meerut, how to choose an office building architect, MTBOSS architect, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/architect-for-office-building-in-meerut',
  },
  openGraph: {
    title: 'Architect for Office Building Meerut | Design & Build | MTBOSS',
    description:
      'Looking for an architect for an office building in Meerut? Plan floors, core and parking, then get a written proposal from MTBOSS. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/architect-for-office-building-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-architect-for-office-building-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Architect for Office Building in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Architect for Office Building Meerut | Design & Build | MTBOSS',
    description:
      'Looking for an architect for an office building in Meerut? Plan floors, core and parking, then get a written proposal from MTBOSS. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-architect-for-office-building-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/architect-for-office-building-in-meerut',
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