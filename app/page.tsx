import type { Metadata } from "next";

import GlassUniverseShell from "@/components/universe/GlassUniverseShell";
import SiteText from "@/components/universe/SiteText";
import {
  expertiseAreas,
  offers,
  person,
  projects,
  socialLinks,
} from "@/components/universe/content";
import { SITE_URL } from "@/lib/site";

const title = `${person.name} | Websites & Apps for Businesses`;
const description =
  "Full stack developer designing, building and launching fast, search-friendly websites, web apps and mobile apps for businesses. One person from first sketch to launch.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: person.name,
    title,
    description,
    images: [{ url: "/images/melbin-portfolio.jpg", alt: person.name }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/images/melbin-portfolio.jpg"],
  },
  robots: { index: true, follow: true },
};

// Structured data: who this is, what they offer and what they've built.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: person.name,
      jobTitle: person.jobTitle,
      email: `mailto:${person.email}`,
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/images/melbin-portfolio.jpg`,
      description: person.tagline,
      sameAs: socialLinks
        .filter((link) => link.href.startsWith("http"))
        .map((link) => link.href),
      knowsAbout: [...new Set(expertiseAreas.flatMap((area) => area.tools))],
    },
    {
      "@type": "ProfessionalService",
      "@id": `${SITE_URL}/#service`,
      name: `${person.name}, web & app development`,
      url: `${SITE_URL}/`,
      email: person.email,
      founder: { "@id": `${SITE_URL}/#person` },
      description,
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Services",
        itemListElement: offers.map((offer) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: offer },
        })),
      },
    },
    {
      "@type": "ItemList",
      name: "Selected projects",
      itemListElement: projects.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "CreativeWork",
          name: project.title,
          description: project.description,
          url: project.href,
          creator: { "@id": `${SITE_URL}/#person` },
        },
      })),
    },
  ],
};

// The portfolio as one screen: no header, footer or page scroll.
// The dock switches the whole universe between sections.
export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <GlassUniverseShell />
      <SiteText />
    </>
  );
}
