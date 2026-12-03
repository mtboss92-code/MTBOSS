// app/(meerut_keywords)/best-architect-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';



export const metadata = {
  title: 'Best Architect in Meerut | How to Choose | MTBOSS',
  description:
    'Searching for the best architect in Meerut? Learn what to check, then talk to MTBOSS for plans and 3D views. Call +91 94584 10866.',
  keywords:
    'best architect in Meerut, top architect Meerut, how to choose an architect Meerut, residential architect Meerut, commercial architect Meerut, house design Meerut, architect for villa Meerut, architect and builder Meerut, architect fees Meerut, architectural design Meerut, building plan Meerut, MTBOSS Meerut, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator',
  alternates: {
    canonical: 'https://www.MTBOSS.in/best-architect-in-meerut',
  },
  openGraph: {
    title: 'Best Architect in Meerut | How to Choose | MTBOSS',
    description:
      'Searching for the best architect in Meerut? Learn what to check, then talk to MTBOSS for plans and 3D views. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/best-architect-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-best-architect-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Best Architect in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Best Architect in Meerut | How to Choose | MTBOSS',
    description:
      'Searching for the best architect in Meerut? Learn what to check, then talk to MTBOSS for plans and 3D views. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-best-architect-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/best-architect-in-meerut',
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