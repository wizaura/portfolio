"use client";

import { useRef } from "react";
import { motion } from "motion/react";

import ProjectsScene from "./ContactScene";
import ContactServices from "./ContactServices";
import ContactForm from "./ContactForm";

export default function Contact() {
  // The glass scene reads these to put one slab behind each panel.
  const panelRefs = useRef<(HTMLElement | null)[]>([]);

  return (
    <section
      id="contact"
      className="relative isolate overflow-hidden px-6 py-12 text-[#F0F6FF] sm:px-12 lg:px-20 md:py-20"
    >
      <div className="relative z-10 mx-auto max-w-[1500px]">
        <div className="mb-6 flex flex-col justify-between gap-6 md:mb-8 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55 }}
              className="flex items-center gap-4"
            >
              <span className="h-px w-10 bg-[#48B8FF]" />
              <p className="font-mono text-[10px] tracking-[0.3em] text-[#48B8FF] sm:text-xs">
                CONTACT
              </p>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.06 }}
              className="mt-6 font-display text-5xl font-bold leading-[0.98] tracking-[-0.065em] text-white drop-shadow-[0_4px_28px_rgba(7,20,38,0.8)] sm:text-7xl lg:text-8xl"
            >
              LET&apos;S BUILD
              <br />
              <span className="text-gradient">SOMETHING.</span>
            </motion.h2>
          </div>

          <p className="max-w-sm text-sm text-justify leading-7 text-[#B4C8DC] [text-shadow:0_2px_20px_rgba(7,20,38,0.85)] sm:text-base sm:leading-8">
            SEO specialist and full stack developer. I help you get found, and
            I build the products people find: websites, platforms and apps.
          </p>
        </div>

        {/* The glass scene sits behind the grid. The wrapper must be
            positioned, and the grid must sit above the scene. */}
        <div className="relative">
          <ProjectsScene count={2} cardRefs={panelRefs} hover={false} />

          <div className="relative z-10 grid gap-5 sm:gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-7">
            <motion.div
              ref={(element) => {
                panelRefs.current[0] = element;
              }}
              className="relative p-3 sm:p-4"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            >
              <ContactServices />
            </motion.div>

            <motion.div
              ref={(element) => {
                panelRefs.current[1] = element;
              }}
              className="relative p-3 sm:p-4"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{ duration: 0.65, delay: 0.09, ease: [0.22, 1, 0.36, 1] }}
            >
              <ContactForm />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
