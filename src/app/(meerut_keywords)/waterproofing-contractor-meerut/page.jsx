// app/(meerut_keywords)/waterproofing-contractor-in-meerut/page.jsx
import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Waterproofing Contractor Meerut | Leak Repair | MTBOSS',
  description:
    'Hiring a waterproofing contractor in Meerut? MTBOSS inspects first, quotes item-wise and treats roofs, walls and bathrooms. Call +91 94584 10866.',
  keywords:
    'waterproofing contractor Meerut, waterproofing contractors in Meerut, waterproofing applicator Meerut, roof waterproofing contractor Meerut, bathroom waterproofing contractor Meerut, wall waterproofing contractor Meerut, leakage repair contractor Meerut, terrace waterproofing contractor Meerut, waterproofing work Meerut, waterproofing cost Meerut, MTBOSS Meerut, MTBOSS Moradabad, MTBOSS Bareilly, MTBOSS budget calculator',
  alternates: {
    canonical: 'https://www.MTBOSS.in/waterproofing-contractor-in-meerut',
  },
  openGraph: {
    title: 'Waterproofing Contractor Meerut | Leak Repair | MTBOSS',
    description:
      'Hiring a waterproofing contractor in Meerut? MTBOSS inspects first, quotes item-wise and treats roofs, walls and bathrooms. Call +91 94584 10866.',
    url: 'https://www.MTBOSS.in/waterproofing-contractor-in-meerut',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-waterproofing-contractor-in-meerut.jpg',
        width: 1200,
        height: 630,
        alt: 'Waterproofing Contractor in Meerut - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Waterproofing Contractor Meerut | Leak Repair | MTBOSS',
    description:
      'Hiring a waterproofing contractor in Meerut? MTBOSS inspects first, quotes item-wise and treats roofs, walls and bathrooms. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-waterproofing-contractor-in-meerut.jpg'],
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
    url: 'https://www.MTBOSS.in/waterproofing-contractor-in-meerut',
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
        name: 'How do I choose a waterproofing contractor in Meerut?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Choose one who inspects before quoting, explains the cause of the leak, names methods and materials in writing, tests the work, gives written warranty terms and links payments to progress.',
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
        name: 'How much does a waterproofing contractor charge in Meerut?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'It depends on the area, severity, surface condition, method and materials, so a clear figure is given after inspection and discussion. Use the free Budget Calculator on the MTBOSS website, or request a detailed quote.',
        },
      },
      {
        '@type': 'Question',
        name: 'Should I pay an advance to a waterproofing contractor?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Prefer payments tied to stages such as preparation, application, curing and handover, with the schedule written in the agreement.',
        },
      },
      {
        '@type': 'Question',
        name: 'What should a waterproofing warranty cover?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Ask what is covered, for how long, what conditions apply and what voids it, and get the terms in writing.',
        },
      },
      {
        '@type': 'Question',
        name: 'When is the best time to waterproof?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Before the monsoon is ideal, and winter is a good season for treatment and curing. Leaks that appear during the rains can be inspected and planned for the first dry period.',
        },
      },
      {
        '@type': 'Question',
        name: 'What should I send first to get a quote?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Photos of the leak, when it appears, building type and floors, age of the building, your locality and any past repairs.',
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