// app/(meerut_keywords)/architect-for-house-plan-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Architect for House Plan Meerut | Custom Plans | MTBOSS',
  description:
    'Need an architect for a house plan in Meerut? Learn plan types, plot-wise planning and approvals, then get a written quote from MTBOSS. Call +91 94584 10866.',
  keywords:
    'architect for house plan Meerut, house plan Meerut, floor plan Meerut, custom house plan Meerut, map banwana Meerut, small plot house plan Meerut, 2 BHK house plan Meerut, 3 BHK house plan Meerut, house plan approval Meerut, how to choose an architect for house plan, MTBOSS architect, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/architect-for-house-plan-in-meerut',
  },
  openGraph: {
    title: 'Architect for House Plan Meerut | Custom Plans | MTBOSS',
    description:
      'Need an architect for a house plan in Meerut? Learn plan types, plot-wise planning and approvals, then get a written quote from MTBOSS. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/architect-for-house-plan-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-architect-for-house-plan-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Architect for House Plan in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Architect for House Plan Meerut | Custom Plans | MTBOSS',
    description:
      'Need an architect for a house plan in Meerut? Learn plan types, plot-wise planning and approvals, then get a written quote from MTBOSS. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-architect-for-house-plan-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/architect-for-house-plan-in-meerut',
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