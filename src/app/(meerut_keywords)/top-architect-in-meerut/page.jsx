// app/(meerut_keywords)/top-architect-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';



export const metadata = {
  title: 'Top Architect in Meerut | Shortlist & Compare | MTBOSS',
  description:
    'Want a top architect in Meerut? Shortlist, compare and meet MTBOSS for plans, 3D views and clear costs. Call +91 94584 10866.',
  keywords:
    'top architect in Meerut, top architects Meerut, leading architect Meerut, how to shortlist an architect Meerut, residential architect Meerut, commercial architect Meerut, house design Meerut, architect for villa Meerut, architect and builder Meerut, architectural design Meerut, building plan Meerut, MTBOSS Meerut, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator',
  alternates: {
    canonical: 'https://www.MTBOSS.in/top-architect-in-meerut',
  },
  openGraph: {
    title: 'Top Architect in Meerut | Shortlist & Compare | MTBOSS',
    description:
      'Want a top architect in Meerut? Shortlist, compare and meet MTBOSS for plans, 3D views and clear costs. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/top-architect-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-top-architect-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Top Architect in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Top Architect in Meerut | Shortlist & Compare | MTBOSS',
    description:
      'Want a top architect in Meerut? Shortlist, compare and meet MTBOSS for plans, 3D views and clear costs. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-top-architect-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/top-architect-in-meerut',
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