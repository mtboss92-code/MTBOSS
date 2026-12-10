import Banner from './Banner';
import Content from './Content';
import QuickServices from '../../components/home/QuickServices';
import CalculatorCTA from '../../components/home/CalculatorCTA';
import Services from '../../components/home/Services';

export const metadata = {
  title: 'Architecture & Interior Design Company in Moradabad | MTBOSS',
  description:
    'Plan, design and build your home or shop with MTBOSS, a full-service architecture and interior design company in Moradabad. Free estimate.',
  keywords:
    'modular kitchen near me Moradabad, modular kitchen company near me Moradabad, modular kitchen dealer near me Moradabad, modular kitchen shop near me Moradabad, modular kitchen designer near me Moradabad, kitchen interior near me Moradabad, modular kitchen installation near me Moradabad, modular kitchen service near me Moradabad, MTBOSS modular kitchen Moradabad, modular kitchen Kanth Road Moradabad',
  alternates: {
    canonical: 'https://www.MTBOSS.in/moradabad',
  },
  openGraph: {
    title: 'Architecture & Interior Design Company in Moradabad | MTBOSS',
    description:
      'Plan, design and build your home or shop with MTBOSS, a full-service architecture and interior design company in Moradabad. Free estimate.',
    url: 'https://www.MTBOSS.in/moradabad',
    siteName: 'MTBOSS Construction Private Limited',
    images: [
      {
        url: 'https://www.MTBOSS.in/og-modular-kitchen-near-me-moradabad.jpg',
        width: 1200,
        height: 630,
        alt: 'Modular Kitchen Near Me in Moradabad - MTBOSS',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Architecture & Interior Design Company in Moradabad | MTBOSS',
    description:
      'Plan, design and build your home or shop with MTBOSS, a full-service architecture and interior design company in Moradabad. Free estimate., offers site visits, design, installation and local service. Call +91 94584 10866.',
    images: ['https://www.MTBOSS.in/og-modular-kitchen-near-me-moradabad.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const localBusinessSchema =
{
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['LocalBusiness', 'HomeAndConstructionBusiness'],
      name: 'MTBOSS Construction Private Limited',
      url: 'https://www.mtboss.in/moradabad',
      telephone: '+91 94584 10866',
      email: 'inquiry@mtboss.in',
      address: {
        '@type': 'PostalAddress',
        streetAddress:
          "Harthala, Kanth Road, behind KR Collection, near Domino's",
        addressLocality: 'Moradabad',
        addressRegion: 'Uttar Pradesh',
        addressCountry: 'IN',
      },
      areaServed: ['Moradabad', 'Bilari'],
      sameAs: [
        'https://instagram.com/mtboss.in_',
        'https://share.google/3XrWEuubaphL42pRd',
      ],
      description:
        'Architecture and interior design company in Moradabad offering house planning, 3D elevation, modular kitchens, false ceilings and complete execution.',
    },
    {
      '@type': 'FAQPage',
      mainEntity: 
      [
        {
          '@type': 'Question',
          name: 'Who is the best architect and interior designer in Moradabad?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'The best choice is a team that plans the structure and interiors together, shares clear pricing and shows a material list before work starts. MTBOSS follows this approach for every home and commercial project.',
          },
        },
        {
          '@type': 'Question',
          name: 'Do you provide both architecture and interior design services?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. MTBOSS handles floor plans, 3D elevation, interior design and site execution as one project.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can I hire you only for design and not construction?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. You can take only the floor plan, 3D elevation or interior design, or choose complete design with execution.',
          },
        },
      ],
    },
  ],
};

export default function Page() {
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
