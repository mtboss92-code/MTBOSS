// app/(meerut_keywords)/interior-design-company-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';




export const metadata = {
  title: 'Interior Design Company Meerut | Design & Execution | MTBOSS',
  description:
    'Looking for an interior design company in Meerut? MTBOSS offers kitchens, wardrobes and turnkey interiors with itemised quotes. Call +91 94584 10866.',
  keywords:
    'interior design company Meerut, interior design companies in Meerut, interior design firm Meerut, interior decorators Meerut, turnkey interior company Meerut, residential interior company Meerut, commercial interior company Meerut, modular kitchen company Meerut, wardrobe company Meerut, interior and construction company Meerut, design and build interior Meerut, MTBOSS Meerut, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator, interior design quote Meerut',
  alternates: {
    canonical: 'https://www.MTBOSS.in/interior-design-company-meerut',
  },
  openGraph: {
    title: 'Interior Design Company Meerut | Design & Execution | MTBOSS',
    description:
      'Looking for an interior design company in Meerut? MTBOSS offers kitchens, wardrobes and turnkey interiors with itemised quotes. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/interior-design-company-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-interior-design-company-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Interior Design Company in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Interior Design Company Meerut | Design & Execution | MTBOSS',
    description:
      'Looking for an interior design company in Meerut? MTBOSS offers kitchens, wardrobes and turnkey interiors with itemised quotes. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-interior-design-company-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/interior-design-company-meerut',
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