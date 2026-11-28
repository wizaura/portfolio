
import About from "@/components/about/About";
import Hero from "@/components/hero/Hero";

export default function Home() {
  return (
    <main>
      <Hero />

      <About />

      <section
        id="skills"
        className="relative flex min-h-screen items-center px-6 py-32 text-[#F0F6FF] sm:px-12 lg:px-20"
      >
        <div className="mx-auto max-w-7xl">
          <p className="font-mono text-xs tracking-[0.25em] text-[#48B8FF]">
            SECTOR 03 / EXPERTISE
          </p>
          <h2 className="mt-6 text-5xl font-bold">
            My capabilities.
          </h2>
        </div>
      </section>

      <section
        id="projects"
        className="relative flex min-h-screen items-center px-6 py-32 text-[#F0F6FF] sm:px-12 lg:px-20"
      >
        <div className="mx-auto max-w-7xl">
          <p className="font-mono text-xs tracking-[0.25em] text-[#48B8FF]">
            SECTOR 04 / PROJECTS
          </p>
          <h2 className="mt-6 text-5xl font-bold">
            Worlds I've built.
          </h2>
        </div>
      </section>

      <section
        id="contact"
        className="relative flex min-h-screen items-center px-6 py-32 text-[#F0F6FF] sm:px-12 lg:px-20"
      >
        <div className="mx-auto max-w-7xl">
          <p className="font-mono text-xs tracking-[0.25em] text-[#48B8FF]">
            SECTOR 05 / CONTACT
          </p>
          <h2 className="mt-6 text-5xl font-bold">
            Let's create something.
          </h2>
        </div>
      </section>
    </main>
  );
}
