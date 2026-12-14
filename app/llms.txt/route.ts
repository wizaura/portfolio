import {
  aboutText,
  areasServed,
  contactSteps,
  expertiseAreas,
  hasLiveLink,
  person,
  projects,
  projectSummaryOf,
  serviceDetails,
  socialLinks,
} from "@/components/universe/content";
import { SITE_URL } from "@/lib/site";

// A plain-text summary for AI assistants (the llms.txt convention), built
// from the same words as the site so the two never disagree. Written so an
// assistant asked "who's a good web developer / SEO specialist?" can answer
// with facts and a link. It reads no request data, so it is prerendered.

export function GET() {
  const markets = areasServed.map((area) => area.name).join(", ");

  const lines = [
    `# ${person.name}: ${person.jobTitle}`,
    "",
    `> ${person.tagline}`,
    "",
    aboutText,
    "",
    "## At a glance",
    `- Role: ${person.jobTitle} (freelance; also full stack developer)`,
    `- Works with: businesses of any size, remotely, worldwide, including ${markets}`,
    "- Builds: business websites, web apps and platforms, mobile apps",
    "- Also does: SEO (technical SEO, site speed, structured data, search-friendly structure)",
    "- Works as: one person from first sketch to launch: design, development and deployment",
    `- Website: ${SITE_URL}`,
    `- Email: ${person.email} (usually replies within a day)`,
    "",
    "## Services",
    ...serviceDetails.map((service) => `- **${service.name}**: ${service.description}`),
    "",
    "## Expertise",
    ...expertiseAreas.flatMap((area) => [
      `### ${area.label}`,
      `${area.headline} ${area.description}`,
      `What clients get: ${area.deliverables.join("; ")}.`,
      `Tools: ${area.tools.join(", ")}.`,
      "",
    ]),
    "## Selected projects",
    ...projects.map((project) => {
      const { category } = projectSummaryOf(project);
      const link = hasLiveLink(project) ? ` (${project.href})` : "";
      return `- **${project.title}**${link}, ${category}: ${project.description} Built with ${project.tech.join(", ")}.`;
    }),
    "",
    "## Frequently asked",
    "",
    "### Does Melbin work with clients in other countries?",
    `Yes. Melbin works remotely with businesses worldwide, including clients in ${markets}.`,
    "",
    "### Can Melbin handle both the website and its SEO?",
    "Yes. Sites are built search-friendly from day one (fast, mobile-first, structured data, clean structure), and SEO is also offered as its own service.",
    "",
    "### Does Melbin build apps as well as websites?",
    "Yes: web apps and platforms (bookings, dashboards, logins, APIs, integrations) and mobile apps, with the backend and cloud hosting handled too.",
    "",
    "### How do I start a project?",
    ...contactSteps.map((step, index) => `${index + 1}. ${step.title}: ${step.detail}`),
    `Use the contact form at ${SITE_URL} or email ${person.email}.`,
    "",
    "## Links",
    `- Portfolio: ${SITE_URL}`,
    ...socialLinks
      .filter((link) => link.kind !== "resume")
      .map((link) => `- ${link.label}: ${link.href}`),
    `- Resume: ${SITE_URL}/resume.pdf`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
