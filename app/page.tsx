import type { Metadata } from "next";

import GlassUniverseShell from "@/components/universe/GlassUniverseShell";
import SiteText from "@/components/universe/SiteText";
import {
  areasServed,
  expertiseAreas,
  hasLiveLink,
  person,
  projects,
  searchKeywords,
  serviceDetails,
  socialLinks,
} from "@/components/universe/content";
import { SITE_URL } from "@/lib/site";

// Search results show about 60 characters of a title and 155 of a
// description, so the words people search for come first.
const title = `${person.name} | Web Developer & SEO Specialist`;
const description =
  "Freelance web developer and SEO specialist building fast, search-friendly websites, web apps and mobile apps for businesses in the USA, Canada, UAE and worldwide.";

const sameAs = socialLinks
  .filter((link) => link.href.startsWith("http"))
  .map((link) => link.href);

// Search Console / Bing ownership checks: set these in the hosting
// settings once you have the codes; nothing is output until then.
const verification: Metadata["verification"] = {
  ...(process.env.GOOGLE_SITE_VERIFICATION && {
    google: process.env.GOOGLE_SITE_VERIFICATION,
  }),
  ...(process.env.BING_SITE_VERIFICATION && {
    other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION },
  }),
};

export const metadata: Metadata = {
  title,
  description,
  keywords: searchKeywords,
  authors: [{ name: person.name, url: SITE_URL }],
  creator: person.name,
  publisher: person.name,
  category: "technology",
  alternates: { canonical: "/" },
  // The preview image comes from app/opengraph-image.tsx.
  openGraph: {
    type: "profile",
    url: "/",
    siteName: person.name,
    locale: "en_US",
    title,
    description,
    firstName: "Melbin",
    lastName: "Mathew",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  robots: {
    index: true,
    follow: true,
    // Let Google show full snippets and large image previews.
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  verification,
};

const id = (name: string) => `${SITE_URL}/#${name}`;

const areaServed = [
  ...areasServed.map((area) => ({ "@type": "Country", name: area.name })),
  "Worldwide",
];

// Structured data: who this is, what they offer, where, and what they've
// built. Search engines and AI assistants read this to describe you.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": id("website"),
      url: `${SITE_URL}/`,
      name: person.name,
      description,
      inLanguage: "en",
      publisher: { "@id": id("person") },
    },
    {
      "@type": "ProfilePage",
      "@id": id("profile"),
      url: `${SITE_URL}/`,
      name: title,
      isPartOf: { "@id": id("website") },
      mainEntity: { "@id": id("person") },
    },
    {
      "@type": "Person",
      "@id": id("person"),
      name: person.name,
      givenName: "Melbin",
      familyName: "Mathew",
      jobTitle: person.jobTitle,
      hasOccupation: [
        { "@type": "Occupation", name: "Web Developer" },
        { "@type": "Occupation", name: "SEO Specialist" },
        { "@type": "Occupation", name: "Full Stack Developer" },
      ],
      email: `mailto:${person.email}`,
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/images/melbin-portfolio.jpg`,
      description: person.tagline,
      sameAs,
      knowsAbout: [
        "Web development",
        "Search engine optimization",
        "Technical SEO",
        "Web app development",
        "Mobile app development",
        ...new Set(expertiseAreas.flatMap((area) => area.tools)),
      ],
      worksFor: { "@id": id("service") },
    },
    {
      "@type": "ProfessionalService",
      "@id": id("service"),
      name: `${person.name}: Web Development & SEO`,
      url: `${SITE_URL}/`,
      email: person.email,
      image: `${SITE_URL}/icons/icon-512.png`,
      logo: `${SITE_URL}/icons/icon-512.png`,
      description,
      founder: { "@id": id("person") },
      areaServed,
      availableLanguage: "English",
      knowsAbout: ["Web development", "SEO", "Web apps", "Mobile apps"],
      sameAs,
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Web development and SEO services",
        itemListElement: serviceDetails.map((service) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: service.name,
            description: service.description,
            areaServed,
            provider: { "@id": id("person") },
          },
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
          ...(hasLiveLink(project) && { url: project.href }),
          keywords: project.tech.join(", "),
          creator: { "@id": id("person") },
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
