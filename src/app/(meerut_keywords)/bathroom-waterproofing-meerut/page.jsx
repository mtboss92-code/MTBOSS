// app/(meerut_keywords)/bathroom-waterproofing-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';




export const metadata = {
  title: 'Bathroom Waterproofing Meerut | Leakage Repair | MTBOSS',
  description:
    'Bathroom leakage in Meerut? MTBOSS offers bathroom waterproofing with leak tracing, tested treatment and a clear quote. Call +91 94584 10866 for a free visit.',
  keywords:
    'bathroom waterproofing Meerut, bathroom leakage repair Meerut, toilet waterproofing Meerut, bathroom seepage treatment Meerut, waterproofing before tiling Meerut, bathroom waterproofing cost Meerut, waterproofing contractor Meerut, MTBOSS',
  alternates: {
    canonical: 'https://www.MTBOSS.in/bathroom-waterproofing-meerut',
  },
  openGraph: {
    title: 'Bathroom Waterproofing Meerut | Leakage Repair | MTBOSS',
    description:
      'Bathroom leakage in Meerut? MTBOSS offers bathroom waterproofing with leak tracing, tested treatment and a clear quote. Call +91 94584 10866 for a free visit.',
    url: 'https://www.MTBOSS.in/bathroom-waterproofing-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-bathroom-waterproofing-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Bathroom Waterproofing Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Bathroom Waterproofing Meerut | Leakage Repair | MTBOSS',
    description:
      'Bathroom leakage in Meerut? MTBOSS offers bathroom waterproofing with leak tracing, tested treatment and a clear quote. Call +91 94584 10866 for a free visit.',
    images: ['https://www.MTBOSS.in/og-bathroom-waterproofing-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/bathroom-waterproofing-meerut',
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