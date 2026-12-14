import type { MetadataRoute } from "next";

import { person } from "@/components/universe/content";

// Makes the portfolio installable: home screen on phones, its own window on
// laptops. Colours match the glass universe so launch feels seamless.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${person.name} | Web Developer & SEO Specialist`,
    short_name: "Melbin",
    description:
      "Freelance web developer and SEO specialist building fast, search-friendly websites and apps for businesses worldwide.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#071426",
    theme_color: "#071426",
    categories: ["business", "productivity", "developer"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
