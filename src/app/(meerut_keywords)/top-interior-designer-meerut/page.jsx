// app/(meerut_keywords)/top-interior-designer-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';



export const metadata = {
  title: 'Top Interior Designer Meerut | 3D Design & Quotes | MTBOSS',
  description:
    'Want a top interior designer in Meerut? MTBOSS plans kitchens, wardrobes, ceilings and full homes with 3D views and itemised quotes. Call +91 94584 10866.',
  keywords:
    'top interior designer Meerut, top interior designers in Meerut, leading interior designer Meerut, professional interior designer Meerut, best home interior Meerut, luxury interior designer Meerut, budget interior designer Meerut, modular kitchen Meerut, wardrobe designer Meerut, false ceiling designer Meerut, commercial interior Meerut, interior and construction company Meerut, MTBOSS Meerut, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator',
  alternates: {
    canonical: 'https://www.MTBOSS.in/top-interior-designer-in-meerut',
  },
  openGraph: {
    title: 'Top Interior Designer Meerut | 3D Design & Quotes | MTBOSS',
    description:
      'Want a top interior designer in Meerut? MTBOSS plans kitchens, wardrobes, ceilings and full homes with 3D views and itemised quotes. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/top-interior-designer-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-top-interior-designer-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Top Interior Designer Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Top Interior Designer Meerut | 3D Design & Quotes | MTBOSS',
    description:
      'Want a top interior designer in Meerut? MTBOSS plans kitchens, wardrobes, ceilings and full homes with 3D views and itemised quotes. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-top-interior-designer-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/top-interior-designer-in-meerut',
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