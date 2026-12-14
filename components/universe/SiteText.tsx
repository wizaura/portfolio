import {
  aboutText,
  contactSteps,
  expertiseAreas,
  hasLiveLink,
  offers,
  person,
  projectSummaryOf,
  projects,
  promises,
  socialLinks,
} from "./content";

/*
 * The whole site as plain HTML, sent with the first response.
 *
 * The slides only exist after JavaScript runs and someone clicks the dock,
 * so without this, search engines and AI crawlers (most don't run JS) would
 * only ever see the hero. Same words as the slides, from ./content, so it is
 * an honest text version of what visitors can reach, like tabbed content.
 * Visually hidden; screen readers can use it as a full-text version.
 */
export default function SiteText() {
  return (
    <div className="sr-only">
      <section aria-label="About">
        <h2>About {person.name}: websites and apps for businesses</h2>
        <p>{aboutText}</p>
        <h3>What you can hire me for</h3>
        <ul>
          {offers.map((offer) => (
            <li key={offer}>{offer}</li>
          ))}
        </ul>
        <p>
          Clients include{" "}
          {projects.map((project) => project.title).join(", ")} and more.
        </p>
      </section>

      <section aria-label="Expertise">
        <h2>Expertise: everything your product needs, under one roof</h2>
        {expertiseAreas.map((area) => (
          <article key={area.id}>
            <h3>{area.label}</h3>
            <p>
              {area.headline} {area.description}
            </p>
            <ul>
              {area.deliverables.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p>Tools: {area.tools.join(", ")}.</p>
          </article>
        ))}
        <ul>
          {promises.map((promise) => (
            <li key={promise}>{promise}</li>
          ))}
        </ul>
      </section>

      <section aria-label="Projects">
        <h2>Selected projects</h2>
        {projects.map((project) => (
          <article key={project.id}>
            <h3>
              {hasLiveLink(project) ? (
                <a href={project.href}>{project.title}</a>
              ) : (
                project.title
              )}
            </h3>
            <p>{projectSummaryOf(project).category}</p>
            <p>{project.description}</p>
            <p>Built with {project.tech.join(", ")}.</p>
          </article>
        ))}
      </section>

      <section aria-label="Contact">
        <h2>Contact: start your project</h2>
        <ol>
          {contactSteps.map((step) => (
            <li key={step.title}>
              {step.title}: {step.detail}
            </li>
          ))}
        </ol>
        <p>
          Email <a href={`mailto:${person.email}`}>{person.email}</a>. Usually
          replies within a day.
        </p>
        <ul>
          {socialLinks.map((link) => (
            <li key={link.href}>
              <a href={link.href}>{link.label}</a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
