
 // app/(moradabad_keywords)/architect-in-moradabad/page.jsx
import Banner from "./Banner";
import Content from "./Content";
import QuickServices from "../../components/home/QuickServices";
import CalculatorCTA from "../../components/home/CalculatorCTA";
import Services from "../../components/home/Services";

export const metadata = {
  title: "Architect in Moradabad | Design & Build – MTBOSS",
  description:
    "Trusted architect in Moradabad for homes, hospitals, schools & hotels. Map design, MDA approval support & construction. Call +91 94584 10866.",
  keywords:
    "architect in Moradabad, best architect in Moradabad, architect near me Moradabad, house design Moradabad, home architect Moradabad, commercial architect Moradabad, residential architect Moradabad, building plan Moradabad, house elevation design Moradabad, construction company Moradabad, architect and contractor Moradabad, MTBOSS construction Moradabad, house construction cost Moradabad, 3D elevation Moradabad, vastu architect Moradabad",
  alternates: {
    canonical: "https://www.MTBOSS.in/architect-in-moradabad",
  },
  openGraph: {
    title: "Architect in Moradabad | Design & Build – MTBOSS",
    description:
      "Trusted architect in Moradabad for homes, hospitals, schools & hotels. Map design, MDA approval support & construction. Call +91 94584 10866.",
    url: "https://www.MTBOSS.in/architect-in-moradabad",
    siteName: "MTBOSS Construction Private Limited",
    images: [
      {
        url: "https://www.MTBOSS.in/og-architect-moradabad.jpg",
        width: 1200,
        height: 630,
        alt: "Architect in Moradabad - MTBOSS Construction",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Architect in Moradabad | Design & Build – MTBOSS",
    description:
      "Looking for a trusted architect in Moradabad? MTBOSS offers house design, commercial planning, construction and material supply under one roof. Call +91 94584 10866 for a free quote.",
    images: ["https://www.MTBOSS.in/og-architect-moradabad.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function Page() {
  const professionalServiceSchema = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "MTBOSS Construction Private Limited",
    url: "https://www.mtboss.in/",
    description:
      "Architect and construction company in Moradabad for homes, hospitals, schools, hotels, factories and commercial buildings.",
    telephone: "+919458410866",
    email: "inquiry@mtboss.in",
    address: {
      "@type": "PostalAddress",
      streetAddress:
        "Harthala, Kanth Road, Behind KR Collection, Near Domino's",
      addressLocality: "Moradabad",
      addressRegion: "Uttar Pradesh",
      addressCountry: "IN",
    },
    areaServed: [
      "Moradabad",
      "Bilari",
      "Rampur",
      "Bareilly",
      "Sambhal",
      "Amroha",
    ],
    sameAs: [
      "https://www.instagram.com/mtboss.in_/",
      "https://www.youtube.com/@mtbossconstruction4906",
      "https://share.google/3XrWEuubaphL42pRd",
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(professionalServiceSchema),
        }}
      />

      <Banner />
      <Content />
      <QuickServices />
      <Services />
      <CalculatorCTA />
    </>
  );
}
