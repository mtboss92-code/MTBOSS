// app/(meerut_keywords)/waterproofing-cost-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Waterproofing Cost in Meerut | Clear Quotes | MTBOSS',
  description:
    'Wondering about waterproofing cost in Meerut? Learn what drives the price and get an itemised MTBOSS quote after inspection. Call +91 94584 10866.',
  keywords:
    'waterproofing cost in Meerut, waterproofing charges Meerut, waterproofing rate Meerut, roof waterproofing cost Meerut, terrace waterproofing cost Meerut, bathroom waterproofing cost Meerut, wall waterproofing cost Meerut, waterproofing price per square foot Meerut, waterproofing quote Meerut, waterproofing estimate Meerut, leakage repair cost Meerut, MTBOSS Meerut, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator',
  alternates: {
    canonical: 'https://www.MTBOSS.in/waterproofing-cost-in-meerut',
  },
  openGraph: {
    title: 'Waterproofing Cost in Meerut | Clear Quotes | MTBOSS',
    description:
      'Wondering about waterproofing cost in Meerut? Learn what drives the price and get an itemised MTBOSS quote after inspection. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/waterproofing-cost-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-waterproofing-cost-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Waterproofing Cost in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Waterproofing Cost in Meerut | Clear Quotes | MTBOSS',
    description:
      'Wondering about waterproofing cost in Meerut? Learn what drives the price and get an itemised MTBOSS quote after inspection. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-waterproofing-cost-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/waterproofing-cost-in-meerut',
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

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How much does waterproofing cost in Meerut?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'It depends on the area, severity of the leak, surface condition, method, material grade and restoration needs, so a clear figure is given after inspection and discussion. Use the free Budget Calculator on the MTBOSS website, or request a detailed quote.',
        },
      },
      {
        '@type': 'Question',
        name: 'Why do waterproofing quotes differ so much?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Quotes differ in method, material grade, number of layers, surface preparation, restoration and warranty. Compare these points, not just the final total.',
        },
      },
      {
        '@type': 'Question',
        name: 'Does MTBOSS provide waterproofing services in Meerut?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'MTBOSS Construction Private Limited is a Moradabad-based architect, interior designer and construction company that serves Moradabad and Bareilly, and its services include waterproofing and repairs. Meerut clients can contact the team with their requirement, and the team will confirm availability and arrangements after discussion.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is the lowest waterproofing quote the best?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Not always. A low quote may leave out preparation, layers, testing or restoration, and the leak can return. Compare scope before price.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I pay in stages?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Prefer stage-wise payments tied to preparation, application, curing and handover, with the schedule written in the agreement.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can waterproofing be done in phases to manage budget?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. You can start with the worst area, such as the roof or a leaking bathroom, and plan the rest later.',
        },
      },
      {
        '@type': 'Question',
        name: 'What should I send first to get a quote?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Photos of the leak, when it appears, building type and floors, rough sizes of affected areas, age of the building, your locality and any past repairs.',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Banner />
      <Content />
      <QuickServices />
      <Services />
      <CalculatorCTA />
    </>
  );
}