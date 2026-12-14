/*
 * Words for the glass universe, kept apart from the animated slides so the
 * server can use them too: the slides render them for people, and
 * SiteText / JSON-LD / llms.txt render the same words for search
 * engines and AI crawlers, which don't click through the dock.
 */
import { projects } from "@/components/projects/projects-data";

export const person = {
  name: "Melbin Mathew",
  jobTitle: "Full Stack Developer",
  email: "melbinmathew.dev@gmail.com",
  tagline:
    "Full stack developer who designs, builds and launches fast, search-friendly websites and apps for businesses.",
};

export const socialLinks = [
  { kind: "linkedin", label: "LinkedIn", href: "https://linkedin.com/in/melbinmathewm" },
  { kind: "github", label: "GitHub", href: "https://github.com/melbinmathewm" },
  { kind: "instagram", label: "Instagram", href: "https://instagram.com/melbinmathewm" },
  { kind: "resume", label: "Resume", href: "/resume.pdf" },
] as const;

export const aboutText =
  "I'm Melbin, a full stack developer who designs, builds and launches websites and apps for businesses: fast, easy to use and made to be found on Google. One person from first sketch to launch, so nothing gets lost between designer and developer.";

export const offers = [
  "Business websites",
  "Web apps & platforms",
  "Mobile apps",
  "SEO & growth",
];

export const processSteps = ["Plan", "Design", "Build", "Launch"];

export interface ExpertiseArea {
  id: "websites" | "platforms" | "data" | "cloud";
  label: string;
  /** Shorter label for the phone tab row. */
  short: string;
  headline: string;
  description: string;
  deliverables: string[];
  tools: string[];
}

export const expertiseAreas: ExpertiseArea[] = [
  {
    id: "websites",
    label: "Websites & Interfaces",
    short: "Websites",
    headline: "Websites that win the first impression.",
    description:
      "Fast, polished interfaces that make your business look as good as it truly is, on every screen and device.",
    deliverables: [
      "Custom-built around your brand",
      "Mobile-first and fast-loading",
      "SEO-ready structure from day one",
    ],
    tools: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
  },
  {
    id: "platforms",
    label: "Apps & Platforms",
    short: "Apps",
    headline: "Platforms that do the real work.",
    description:
      "Bookings, dashboards, logins and integrations: the systems behind your product, built to hold up under real use.",
    deliverables: [
      "Secure accounts and logins",
      "APIs that connect your tools",
      "Admin dashboards you control",
    ],
    tools: ["Node.js", "NestJS", "Express.js", "Laravel", "gRPC"],
  },
  {
    id: "data",
    label: "Data & Content",
    short: "Data",
    headline: "Data you can trust, content you can edit.",
    description:
      "Databases shaped around your business, and content you can update yourself without calling a developer.",
    deliverables: [
      "Structured, scalable databases",
      "Easy content editing (CMS)",
      "Clean data from day one",
    ],
    tools: ["PostgreSQL", "MongoDB", "Supabase", "Firebase", "Sanity CMS"],
  },
  {
    id: "cloud",
    label: "Cloud & Scale",
    short: "Cloud",
    headline: "Launch-ready, and ready to grow.",
    description:
      "Deployed on modern cloud infrastructure that stays fast and dependable as your traffic and business grow.",
    deliverables: [
      "Hosting and deployment handled",
      "Built to scale with demand",
      "Portable, containerised setup",
    ],
    tools: ["AWS", "Vercel", "Docker", "Kubernetes", "RabbitMQ"],
  },
];

export const promises = [
  "One person, design to launch",
  "Performance & SEO built in",
  "Clean code you own",
];

/** Short card lines for each project; the full text is in projects-data. */
export const projectSummaries: Record<string, { category: string; line: string }> = {
  "healora-wellness-centre": {
    category: "Healthcare platform",
    line: "Virtual consultations with specialists, from anywhere.",
  },
  medsprings: {
    category: "Medical supply",
    line: "A global catalogue of ophthalmic products and equipment.",
  },
  "98auto": {
    category: "Automotive",
    line: "Car sourcing and export from the UAE.",
  },
  "marine-masters": {
    category: "Marine industry",
    line: "Engine spares and ship machinery, sourced worldwide.",
  },
  ezora: {
    category: "Travel & mobility",
    line: "Kerala tours, chauffeured rentals and transfers.",
  },
  drchiller: {
    category: "HVAC services",
    line: "Industrial cooling, rentals and maintenance in the UAE.",
  },
};

export const projectSummaryOf = (project: { id: string; description: string }) =>
  projectSummaries[project.id] ?? { category: "Project", line: project.description };

export const hasLiveLink = (project: { href: string }) =>
  Boolean(project.href) && !project.href.includes("example.com");

export const contactSteps = [
  { title: "Share your idea", detail: "A few lines is enough to start." },
  { title: "We talk it through", detail: "Goals, scope and priorities." },
  { title: "I design, build & launch", detail: "One person, start to finish." },
];

export { projects };
