import {
  aboutText,
  expertiseAreas,
  offers,
  person,
  projects,
  projectSummaryOf,
  hasLiveLink,
  socialLinks,
} from "@/components/universe/content";
import { SITE_URL } from "@/lib/site";

// A plain-text summary for AI assistants (the llms.txt convention), built
// from the same words as the site so the two never disagree. It reads no
// request data, so it is prerendered at build time.

export function GET() {
  const lines = [
    `# ${person.name}`,
    "",
    `> ${person.tagline}`,
    "",
    aboutText,
    "",
    "## Services",
    ...offers.map((offer) => `- ${offer}`),
    "",
    "## Expertise",
    ...expertiseAreas.flatMap((area) => [
      `### ${area.label}`,
      area.description,
      `What clients get: ${area.deliverables.join("; ")}.`,
      `Tools: ${area.tools.join(", ")}.`,
      "",
    ]),
    "## Selected projects",
    ...projects.map((project) => {
      const { category } = projectSummaryOf(project);
      const link = hasLiveLink(project) ? ` (${project.href})` : "";
      return `- ${project.title}${link}, ${category}: ${project.description} Built with ${project.tech.join(", ")}.`;
    }),
    "",
    "## Contact",
    `- Email: ${person.email}`,
    `- Website: ${SITE_URL}`,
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
