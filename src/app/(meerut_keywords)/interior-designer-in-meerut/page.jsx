// app/(meerut_keywords)/interior-designer-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';



export const metadata = {
  title: 'Interior Designer in Meerut | Home & Office | MTBOSS',
  description:
    'Looking for an interior designer in Meerut? MTBOSS plans homes and offices with 3D views, clear costs and on-time delivery. Call +91 94584 10866.',
  keywords:
    'interior designer in Meerut, interior design Meerut, home interior Meerut, office interior Meerut, residential interior designer Meerut, modular kitchen Meerut, wardrobe design Meerut, false ceiling Meerut, living room interior Meerut, interior design cost Meerut, interior designer near me Meerut, MTBOSS Meerut, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator',
  alternates: {
    canonical: 'https://www.MTBOSS.in/interior-designer-in-meerut',
  },
  openGraph: {
    title: 'Interior Designer in Meerut | Home & Office | MTBOSS',
    description:
      'Looking for an interior designer in Meerut? MTBOSS plans homes and offices with 3D views, clear costs and on-time delivery. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/interior-designer-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-interior-designer-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Interior Designer in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Interior Designer in Meerut | Home & Office | MTBOSS',
    description:
      'Looking for an interior designer in Meerut? MTBOSS plans homes and offices with 3D views, clear costs and on-time delivery. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-interior-designer-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/interior-designer-in-meerut',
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