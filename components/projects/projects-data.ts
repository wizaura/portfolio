export interface Project {
  id: string;
  title: string;
  /** One or two short lines. */
  description: string;
  /** Shown as a short line of text on the card (the first four are used). */
  tech: string[];
  /** Live site (opens in a new tab). */
  href: string;
  /** Screenshot of the site. Put files in /public/images/projects/.
      If the file is missing, a wireframe placeholder is shown instead. */
  image: string;
}

// TODO: replace these placeholders with your real projects.
// The grid is built for six (3 columns x 2 rows).
export const projects: Project[] = [
  // {
  //   id: "zerava",
  //   title: "Zerava",
  //   description: "Zerava is a UK-based vehicle care booking platform offering convenient one-off and recurring cleaning services, allowing customers to schedule regular vehicle cleaning at their preferred location.",
  //   tech: ["Next.js", "TypeScript", "Tailwind", "NestJS"],
  //   href: "https://zerava.uk",
  //   image: "/images/projects/zerava.png",
  // },
  {
    id: "healora-wellness-centre",
    title: "Healora Wellness Centre",
    description: "Healora Wellness Centre is an online healthcare platform connecting people with professionals across multiple specialties through convenient virtual consultations, making quality care more accessible from anywhere.",
    tech: ["Next.js", "TypeScript", "Tailwind", "NestJS"],
    href: "https://healorawellnesscentre.com",
    image: "/images/projects/healora-wellness-centre.png",
  },
  {
    id: "medsprings",
    title: "Medsprings",
    description: "Medsprings is a global ophthalmic products supplier providing quality surgical instruments, OVDs, intraocular lenses, sutures and ophthalmic equipment to hospitals, eye clinics and medical distributors worldwide.",
    tech: ["Next.js", "Node.js", "PostgreSQL"],
    href: "https://medsprings.in",
    image: "/images/projects/medsprings.png",
  },
  {
    id: "98auto",
    title: "98Auto",
    description: "98Auto is a Dubai-based car sourcing company helping international buyers find the right vehicles, compare competitive dealer offers and arrange vehicle exports from the UAE.",
    tech: ["Next.js", "Tailwind", "Sanity CMS"],
    href: "https://98auto.com",
    image: "/images/projects/98auto.png",
  },
  {
    id: "marine-masters",
    title: "Marine Masters",
    description: "Marine Masters is a trusted global supplier of marine engine spare parts and ship machinery, supporting vessel maintenance, repairs and overhauls with reliable sourcing solutions.",
    tech: ["Next.js", "Tailwind", "Sanity CMS"],
    href: "https://shipsparesworldwide.com",
    image: "/images/projects/marine-masters.png",
  },
  {
    id: "ezora",
    title: "Ezora Tours",
    description: "Ezora Tours & Travels is a Kerala-based travel and mobility company offering premium chauffeur-driven vehicle rentals, customised Kerala tour packages, airport transfers, intercity travel and corporate transportation solutions.",
    tech: ["Next.js", "PostgreSQL", "Typescript"],
    href: "https://ezoratours.com",
    image: "/images/projects/ezora.png",
  },
  {
    id: "drchiller",
    title: "Dr. Chiller",
    description: "Dr Chiller (Chiller Technical Services LLC) is a UAE-based HVAC and cooling solutions provider specialising in industrial and commercial chillers, cold rooms, air-conditioning systems, equipment rentals, installation and maintenance services.",
    tech: ["Next.js", "Supabase", "Tailwind"],
    href: "https://drchiller.com",
    image: "/images/projects/drchiller.webp",
  },
];