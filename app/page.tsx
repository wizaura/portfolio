
import About from "@/components/about/About";
import Capabilities from "@/components/capabilities/Capabilities";
import Contact from "@/components/contact/Contact";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/hero/Hero";
import Projects from "@/components/projects/Projects";

export default function Home() {
  return (
    <>
      <main>
        <Hero />

        <About />

        <Capabilities />

        <Projects />

        <Contact />
      </main>
      <Footer />
    </>
  );
}
