// app/(meerut_keywords)/interior-designer-near-me-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';



export const metadata = {
  title: 'Interior Designer Near Me Meerut | Free 3D Design | MTBOSS',
  description:
    'Need an interior designer near you in Meerut? Share your locality and floor plan with MTBOSS for 3D designs and itemised quotes. Call +91 94584 10866.',
  keywords:
    'interior designer near me Meerut, interior designer near me, home interior designer near me Meerut, local interior designer Meerut, interior designer in my area Meerut, modular kitchen near me Meerut, wardrobe designer near me Meerut, flat interior designer Meerut, office interior near me Meerut, interior design consultation Meerut, interior and construction company Meerut, MTBOSS Meerut, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator',
  alternates: {
    canonical: 'https://www.MTBOSS.in/interior-designer-near-me-meerut',
  },
  openGraph: {
    title: 'Interior Designer Near Me Meerut | Free 3D Design | MTBOSS',
    description:
      'Need an interior designer near you in Meerut? Share your locality and floor plan with MTBOSS for 3D designs and itemised quotes. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/interior-designer-near-me-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-interior-designer-near-me-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Interior Designer Near Me Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Interior Designer Near Me Meerut | Free 3D Design | MTBOSS',
    description:
      'Need an interior designer near you in Meerut? Share your locality and floor plan with MTBOSS for 3D designs and itemised quotes. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-interior-designer-near-me-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/interior-designer-near-me-meerut',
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