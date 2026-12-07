// app/(meerut_keywords)/construction-company-near-me-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Construction Company Near Me Meerut | Free Quote | MTBOSS',
  description:
    'Searching for a construction company near you in Meerut? Share your plot details with MTBOSS for a clear plan and itemised quote. Call +91 94584 10866.',
  keywords:
    'construction company near me Meerut, construction company near me, house construction near me Meerut, home builders near me Meerut, local builders Meerut, building contractor near me Meerut, construction services near me Meerut, residential builders near me Meerut, commercial construction near me Meerut, turnkey builders Meerut, construction cost Meerut, MTBOSS Meerut, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator',
  alternates: {
    canonical: 'https://www.mtboss.in/construction-company-near-me-meerut',
  },
  openGraph: {
    title: 'Construction Company Near Me Meerut | Free Quote | MTBOSS',
    description:
      'Searching for a construction company near you in Meerut? Share your plot details with MTBOSS for a clear plan and itemised quote. Call +91 94584 10866.',
    url: 'https://www.mtboss.in/construction-company-near-me-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.mtboss.in/og-construction-company-near-me-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Construction Company Near Me Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Construction Company Near Me Meerut | Free Quote | MTBOSS',
    description:
      'Searching for a construction company near you in Meerut? Share your plot details with MTBOSS for a clear plan and itemised quote. Call +91 94584 10866.',
    images: ['https://www.mtboss.in/og-construction-company-near-me-meerut.jpg'],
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
    url: 'https://www.mtboss.in/construction-company-near-me-meerut',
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