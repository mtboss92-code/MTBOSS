// app/(meerut_keywords)/best-interior-designer-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';



export const metadata = {
  title: 'Best Interior Designer in Meerut | Free 3D Design | MTBOSS',
  description:
    'Searching for the best interior designer in Meerut? Get 3D designs, modular kitchens, wardrobes and itemised quotes from MTBOSS. WhatsApp +91 94584 10866.',
  keywords:
    'best interior designer in Meerut, interior designer in Meerut, top interior designer Meerut, home interior design Meerut, interior designer for flat Meerut, modular kitchen designer Meerut, wardrobe interior Meerut, office interior design Meerut, shop interior designer Meerut, interior design cost Meerut, interior and construction company Meerut, MTBOSS Meerut, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator',
  alternates: {
    canonical: 'https://www.MTBOSS.in/best-interior-designer-in-meerut',
  },
  openGraph: {
    title: 'Best Interior Designer in Meerut | Free 3D Design | MTBOSS',
    description:
      'Searching for the best interior designer in Meerut? Get 3D designs, modular kitchens, wardrobes and itemised quotes from MTBOSS. WhatsApp +91 94584 10866.',
    url: 'https://www.MTBOSS.in/best-interior-designer-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-best-interior-designer-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Best Interior Designer in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Best Interior Designer in Meerut | Free 3D Design | MTBOSS',
    description:
      'Searching for the best interior designer in Meerut? Get 3D designs, modular kitchens, wardrobes and itemised quotes from MTBOSS. WhatsApp +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-best-interior-designer-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/best-interior-designer-in-meerut',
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