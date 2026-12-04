"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  Cloud,
  Code2,
  Database,
  Server,
  type LucideIcon,
} from "lucide-react";

import { capabilities, type CapabilityIcon } from "./capabilities-data";
import CapabilityDisplay from "./CapabilityDisplay";
import ExpertiseScene from "./ExpertiseScene";

const icons: Record<CapabilityIcon, LucideIcon> = {
  frontend: Code2,
  backend: Server,
  data: Database,
  cloud: Cloud,
};

export default function Capabilities() {
  const [activeIndex, setActiveIndex] = useState(0);
  const displayRefs = useRef<(HTMLElement | null)[]>([]);
  const active = capabilities[activeIndex];
  const ActiveIcon = icons[active.icon];

  return (
    <section
      id="skills"
      className="relative isolate overflow-hidden text-[#F0F6FF]"
    >
      <div className="relative z-10 mx-auto flex max-w-[1500px] items-center px-6 py-12 sm:px-12 lg:px-20 sm:py-16">
        <div className="grid w-full items-center gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14 xl:gap-20">
          <div className="max-w-[620px]">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6 }}
              className="flex items-center gap-4"
            >
              <span className="h-px w-10 bg-[#48B8FF]" />
              <p className="font-mono text-[10px] tracking-[0.3em] text-[#72CEFF] sm:text-xs">
                EXPERTISE
              </p>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, delay: 0.08 }}
              className="mt-6 font-display text-4xl font-bold leading-[1.02] tracking-[-0.06em] text-white sm:text-6xl lg:text-7xl"
            >
              From interface
              <br />
              to <span className="text-gradient">infrastructure.</span>
            </motion.h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-justify text-[#B4C8DC] sm:text-base sm:leading-8">
              I work across the full product lifecycle, shaping clear user
              experiences and the dependable systems behind them. Choose an area
              to explore the tools I use.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4 lg:grid-cols-2">
              {capabilities.map((capability, index) => {
                const Icon = icons[capability.icon];
                const selected = activeIndex === index;

                return (
                  <button
                    key={capability.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActiveIndex(index)}
                    className={`group flex min-h-12 w-full items-center gap-3 border-b px-2 py-3 text-left text-xs font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#79D0FF] ${
                      selected
                        ? "border-[#8BD8FF]/80 bg-[linear-gradient(90deg,rgba(72,184,255,0.12),rgba(72,184,255,0.035)_72%,transparent)] text-white"
                        : "border-white/20 text-[#E2EEFA] hover:border-white/45 hover:bg-white/[0.025] hover:text-white"
                    }`}
                  >
                    <span className="font-mono text-[9px] tracking-wider text-[#79D0FF]">0{index + 1}</span>
                    <Icon size={15} className="shrink-0 text-[#8AD5FF]" />
                    <span className="min-w-0 flex-1 truncate">{capability.title}</span>
                    <ArrowUpRight
                      size={13}
                      className={`shrink-0 transition-transform duration-200 ${
                        selected
                          ? "-translate-y-0.5 translate-x-0.5 text-white"
                          : "text-[#C2D7EA] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative">
            <ExpertiseScene cardRefs={displayRefs} />
            <motion.div
              ref={(element) => {
                displayRefs.current[0] = element;
              }}
              initial={{ opacity: 0, x: 28 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.75, delay: 0.12 }}
              className="group relative z-10 min-h-[440px] p-3 sm:p-4"
            >
              <CapabilityDisplay
                capability={active}
                index={activeIndex}
                icon={ActiveIcon}
              />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
