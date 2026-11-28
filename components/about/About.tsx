"use client";

import { motion } from "motion/react";
import { ArrowDownRight, Code2, Layers3, Rocket } from "lucide-react";
import { GlassPanel } from "@/components/ui/GlassButton";

const highlights = [
  {
    number: "01",
    title: "Full stack development",
    description:
      "Building complete digital products, from thoughtful interfaces to scalable backend systems.",
    icon: Code2,
  },
  {
    number: "02",
    title: "Product engineering",
    description:
      "Turning ideas into practical, reliable applications designed around real user needs.",
    icon: Layers3,
  },
  {
    number: "03",
    title: "Continuous evolution",
    description:
      "Exploring new technologies and refining my craft to find better ways to solve problems.",
    icon: Rocket,
  },
];

export default function About() {
  return (
    <section
      id="about"
      className="relative isolate min-h-[100svh] overflow-hidden px-6 pb-24 pt-32 text-[#F0F6FF] sm:px-12 sm:pt-40 lg:px-20 lg:pb-32"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-[#071426]/25 via-[#071426]/55 to-[#071426]/35" />

      <div className="mx-auto max-w-[1500px]">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="flex items-center gap-4"
        >
          <span className="h-px w-10 bg-[#48B8FF]" />
          <p className="font-mono text-[10px] tracking-[0.3em] text-[#48B8FF] sm:text-xs">
            SECTOR 02 / ABOUT
          </p>
        </motion.div>

        <div className="mt-10 grid items-center gap-12 lg:mt-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <motion.div
            initial={{ opacity: 0, x: -35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="font-display text-5xl font-bold leading-[0.98] tracking-[-0.065em] text-white drop-shadow-[0_4px_30px_rgba(7,20,38,0.7)] sm:text-7xl md:text-8xl xl:text-[104px]">
              I BUILD
              <br />
              <span className="text-gradient">BEYOND</span>
              <br />
              THE CODE.
            </h2>

            <div className="mt-7 flex items-center gap-3 sm:mt-9">
              <span className="h-px w-10 bg-[#48B8FF]" />
              <span className="font-mono text-[10px] tracking-[0.2em] text-[#D0E5F7] sm:text-xs">
                FULL STACK DEVELOPER
              </span>
            </div>

            <p className="mt-6 max-w-2xl text-sm leading-7 text-[#B4C8DC] [text-shadow:0_2px_24px_rgba(7,20,38,0.85)] sm:text-base sm:leading-8">
              I&apos;m Melbin Mathew, a Full Stack Developer passionate about
              engineering digital experiences and building products that solve
              meaningful problems. I combine thoughtful design with robust
              engineering to bring ideas to life.
            </p>

            <a
              href="#skills"
              className="group mt-8 inline-flex items-center gap-3 font-mono text-[10px] tracking-[0.2em] text-[#D0E5F7] transition-colors hover:text-white sm:mt-10 sm:text-xs"
            >
              EXPLORE MY EXPERTISE
              <span className="flex size-10 items-center justify-center rounded-full border border-[#B7E5FF]/35 transition-all group-hover:border-[#48B8FF] group-hover:bg-[#48B8FF]/15">
                <ArrowDownRight size={17} />
              </span>
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, delay: 0.12 }}
          >
            <GlassPanel
              color="#48B8FF"
              radius={20}
              interactive={false}
              className="p-6 sm:p-9"
              contentClassName="relative"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#48B8FF]">
                  CURRENT FOCUS
                </span>
                <span className="flex items-center gap-2 font-mono text-[10px] text-[#C6D8E9]">
                  <span className="size-1.5 rounded-full bg-[#48B8FF] shadow-[0_0_10px_#48B8FF]" />
                  BUILDING
                </span>
              </div>

              <h3 className="mt-10 font-display text-3xl font-semibold leading-tight tracking-[-0.04em] sm:mt-14 sm:text-5xl">
                Engineering
                <br />
                <span className="text-gradient">what&apos;s next.</span>
              </h3>
              <p className="mt-5 max-w-md text-sm leading-7 text-[#B4C8DC]">
                Connecting every layer of a product, from frontend experiences
                to backend architecture.
              </p>

              <div className="mt-8 flex flex-wrap gap-2">
                {["Next.js", "React", "Node.js", "NestJS", "PostgreSQL"].map(
                  (tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[#B7E5FF]/25 bg-[#071426]/35 px-3 py-2 font-mono text-[10px] tracking-wide text-[#D0E5F7]"
                    >
                      {tech}
                    </span>
                  )
                )}
              </div>

              <div className="mt-8 border-t border-[#B7E5FF]/20 pt-5">
                <p className="font-mono text-[10px] tracking-[0.18em] text-[#91A8C3]">
                  APPROACH
                </p>
                <p className="mt-2 text-sm text-[#E3F0FC]">
                  Think deeply. Build intentionally. Keep evolving.
                </p>
              </div>
            </GlassPanel>
          </motion.div>
        </div>

        <div className="mt-20 flex items-end justify-between gap-6 sm:mt-28">
          <div>
            <p className="font-mono text-[10px] tracking-[0.25em] text-[#91A8C3]">
              HOW I APPROACH MY WORK
            </p>
            <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-white sm:text-4xl">
              More than writing code.
            </h3>
          </div>
          <p className="hidden max-w-sm text-right text-sm leading-7 text-[#B4C8DC] md:block">
            Good software is a balance of engineering, clarity, and purpose.
          </p>
        </div>

        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {highlights.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.number}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: index * 0.1 }}
              >
                <GlassPanel
                  color="#48B8FF"
                  radius={16}
                  interactive={false}
                  className="h-full p-6 transition-transform duration-300 hover:-translate-y-1 sm:p-7"
                  contentClassName="flex h-full flex-col"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#91A8C3]">
                      / {item.number}
                    </span>
                    <Icon size={20} strokeWidth={1.6} className="text-[#48B8FF]" />
                  </div>
                  <h4 className="mt-8 font-display text-xl font-semibold text-white">
                    {item.title}
                  </h4>
                  <p className="mt-3 text-sm leading-7 text-[#B4C8DC]">
                    {item.description}
                  </p>
                </GlassPanel>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
