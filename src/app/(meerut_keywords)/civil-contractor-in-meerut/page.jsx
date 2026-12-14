// app/(meerut_keywords)/civil-contractor-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Civil Contractor in Meerut | Hire With Confidence | MTBOSS',
  description:
    'Looking for a civil contractor in Meerut? Learn how to scope the job, manage stages and payments, and get a written quote from MTBOSS. Call +91 94584 10866.',
  keywords:
    'civil contractor in Meerut, civil contractor Meerut, building contractor Meerut, RCC contractor Meerut, house construction contractor Meerut, renovation contractor Meerut, boundary wall contractor Meerut, civil work rates Meerut, how to hire a civil contractor, MTBOSS construction, MTBOSS Moradabad, MTBOSS free quote',
  alternates: {
    canonical: 'https://www.MTBOSS.in/civil-contractor-in-meerut',
  },
  openGraph: {
    title: 'Civil Contractor in Meerut | Hire With Confidence | MTBOSS',
    description:
      'Looking for a civil contractor in Meerut? Learn how to scope the job, manage stages and payments, and get a written quote from MTBOSS. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/civil-contractor-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-civil-contractor-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Civil Contractor in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Civil Contractor in Meerut | Hire With Confidence | MTBOSS',
    description:
      'Looking for a civil contractor in Meerut? Learn how to scope the job, manage stages and payments, and get a written quote from MTBOSS. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-civil-contractor-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/civil-contractor-in-meerut',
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