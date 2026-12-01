
import About from "@/components/about/About";
import Capabilities from "@/components/capabilities/Capabilities";
import Hero from "@/components/hero/Hero";
import Projects from "@/components/projects/Projects";

export default function Home() {
  return (
    <main>
      <Hero />

      <About />

      <Capabilities />

      <Projects />

      <section
        id="contact"
        className="min-h-screen bg-[#071426] px-6 py-32"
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
