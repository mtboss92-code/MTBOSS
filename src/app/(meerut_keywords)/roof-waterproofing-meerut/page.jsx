// app/(meerut_keywords)/roof-waterproofing-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';




export const metadata = {
  title: 'Roof Waterproofing Meerut | Leak-Free Roofs | MTBOSS',
  description:
    'Roof leaking in Meerut? MTBOSS offers expert roof waterproofing with leak diagnosis, written quote and flood testing. Call +91 94584 10866 for a free inspection.',
  keywords:
    'roof waterproofing Meerut, terrace waterproofing Meerut, roof leakage repair Meerut, slab leakage treatment Meerut, roof waterproofing cost Meerut, waterproofing contractor Meerut, best waterproofing company Meerut, MTBOSS',
  alternates: {
    canonical: 'https://www.MTBOSS.in/roof-waterproofing-meerut',
  },
  openGraph: {
    title: 'Roof Waterproofing Meerut | Leak-Free Roofs | MTBOSS',
    description:
      'Roof leaking in Meerut? MTBOSS offers expert roof waterproofing with leak diagnosis, written quote and flood testing. Call +91 94584 10866 for a free inspection.',
    url: 'https://www.MTBOSS.in/roof-waterproofing-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-roof-waterproofing-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Roof Waterproofing Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Roof Waterproofing Meerut | Leak-Free Roofs | MTBOSS',
    description:
      'Roof leaking in Meerut? MTBOSS offers expert roof waterproofing with leak diagnosis, written quote and flood testing. Call +91 94584 10866 for a free inspection.',
    images: ['https://www.MTBOSS.in/og-roof-waterproofing-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/roof-waterproofing-meerut',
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