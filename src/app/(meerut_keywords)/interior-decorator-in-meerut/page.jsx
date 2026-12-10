// app/(meerut_keywords)/interior-decorator-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Interior Decorator in Meerut | Home & Office Decor | MTBOSS',
  description:
    'Looking for an interior decorator in Meerut? Learn how to choose one, compare quotes and get a written proposal from MTBOSS. Call +91 94584 10866.',
  keywords:
    'interior decorator in Meerut, home decorator Meerut, home decor Meerut, office decor Meerut, interior decoration cost Meerut, living room decor Meerut, wall decor Meerut, false ceiling Meerut, home makeover Meerut, how to choose interior decorator, MTBOSS interior, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/interior-decorator-in-meerut',
  },
  openGraph: {
    title: 'Interior Decorator in Meerut | Home & Office Decor | MTBOSS',
    description:
      'Looking for an interior decorator in Meerut? Learn how to choose one, compare quotes and get a written proposal from MTBOSS. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/interior-decorator-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-interior-decorator-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Interior Decorator in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Interior Decorator in Meerut | Home & Office Decor | MTBOSS',
    description:
      'Looking for an interior decorator in Meerut? Learn how to choose one, compare quotes and get a written proposal from MTBOSS. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-interior-decorator-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/interior-decorator-in-meerut',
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