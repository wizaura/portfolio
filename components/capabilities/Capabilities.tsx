"use client";

import { useState } from "react";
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
import GlassButton from "../ui/GlassButton";

const icons: Record<CapabilityIcon, LucideIcon> = {
  frontend: Code2,
  backend: Server,
  data: Database,
  cloud: Cloud,
};

export default function Capabilities() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = capabilities[activeIndex];
  const ActiveIcon = icons[active.icon];

  return (
    <section
      id="skills"
      className="relative isolate min-h-[100svh] overflow-hidden text-[#F0F6FF]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-transparent"
      />

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1500px] items-center px-6 py-24 sm:px-12 sm:py-16 lg:px-20 lg:py-24">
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
              <p className="font-mono text-[10px] tracking-[0.3em] text-[#48B8FF] sm:text-xs">
                EXPERTISE
              </p>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, delay: 0.08 }}
              className="mt-6 font-display text-4xl font-bold leading-[1.02] tracking-[-0.06em] text-white drop-shadow-[0_4px_28px_rgba(7,20,38,0.8)] sm:text-6xl lg:text-7xl"
            >
              From interface
              <br />
              to <span className="text-gradient">infrastructure.</span>
            </motion.h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-[#B4C8DC] [text-shadow:0_2px_20px_rgba(7,20,38,0.9)] sm:text-base sm:leading-8">
              I work across the full product lifecycle, shaping clear user
              experiences and the dependable systems behind them. Choose an area
              to explore the tools I use.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
              {capabilities.map((capability, index) => {
                const Icon = icons[capability.icon];
                const selected = activeIndex === index;

                return (
                  <GlassButton
                    key={capability.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActiveIndex(index)}
                    size="sm"
                    radius={12}
                    color={selected ? "#48B8FF" : "#7291B0"}
                    className={`min-h-12 w-full !px-3 !py-3 text-left text-xs font-medium transition-all duration-300 sm:!px-4 ${
                      selected
                        ? "border border-[#72CCFF]/65 shadow-[0_0_24px_rgba(72,184,255,0.16)]"
                        : "border border-white/15 hover:border-white/35"
                    }`}
                    contentClassName="w-full justify-between"
                    icon={
                      <ArrowUpRight
                        size={13}
                        className={`shrink-0 transition-transform duration-300 ${
                          selected
                            ? "translate-x-0.5 -translate-y-0.5 text-white"
                            : "text-[#91A8C3] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        }`}
                      />
                    }
                  >
                    <span className={`flex min-w-0 items-center gap-2 ${selected ? "text-white" : "text-[#B4C8DC]"}`}>
                      <Icon size={15} className="shrink-0 text-[#76CCFF]" />
                      <span className="truncate">{capability.title}</span>
                    </span>
                  </GlassButton>
                );
              })}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 28 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, delay: 0.12 }}
            className="w-full"
          >
            <CapabilityDisplay
              capability={active}
              index={activeIndex}
              icon={ActiveIcon}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
