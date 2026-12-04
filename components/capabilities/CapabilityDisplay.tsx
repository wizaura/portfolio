"use client";

import { AnimatePresence, motion } from "motion/react";
import type { LucideIcon } from "lucide-react";

import type { Capability } from "./capabilities-data";

interface CapabilityDisplayProps {
  capability: Capability;
  index: number;
  icon: LucideIcon;
}

export default function CapabilityDisplay({
  capability,
  index,
  icon: Icon,
}: CapabilityDisplayProps) {
  return (
    <div className="relative z-10 flex min-h-[410px] flex-col p-6 sm:min-h-[420px] sm:p-8">
        <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-4">
          <p className="font-mono text-[9px] tracking-[0.24em] text-[#79D0FF] sm:text-[10px]">
            EXPERTISE / 0{index + 1}
          </p>
          <span className="flex items-center gap-2 font-mono text-[9px] tracking-[0.15em] text-[#B4C8DC]">
            <span className="size-1.5 rounded-full bg-[#69D9C5] shadow-[0_0_10px_#69D9C5]" />
            IN FOCUS
          </span>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={capability.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5, transition: { duration: 0.14 } }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            aria-live="polite"
            className="mt-7"
          >
            <div className="flex size-12 items-center justify-center border border-[#C7EDFF]/55 bg-[linear-gradient(145deg,rgba(196,235,255,0.24),rgba(72,184,255,0.08)_52%,rgba(8,25,46,0.48))] text-[#D8F2FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_0_22px_rgba(72,184,255,0.12)] [clip-path:polygon(12%_0,88%_4%,100%_18%,96%_88%,82%_100%,10%_94%,0_78%,4%_14%)]">
              <Icon size={23} strokeWidth={1.6} />
            </div>

            <h3 className="mt-5 font-display text-3xl font-semibold tracking-[-0.04em] text-white [text-shadow:0_2px_24px_rgba(7,20,38,0.8)] sm:text-4xl">
              {capability.title}
            </h3>
            <p className="mt-3 max-w-lg text-sm leading-7 text-[#B4C8DC] sm:text-base sm:leading-8">
              {capability.description}
            </p>

            <div className="mt-7">
              <p className="font-mono text-[9px] tracking-[0.22em] text-[#91A8C3]">
                TOOLS & TECHNOLOGIES
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {capability.tech.map((technology) => (
                  <span
                    key={technology}
                    className="border border-[#B7E5FF]/20 bg-[linear-gradient(145deg,rgba(183,229,255,0.1),rgba(255,255,255,0.025)_55%,rgba(72,184,255,0.07))] px-3 py-1.5 font-mono text-[10px] tracking-wide text-[#D0E5F7] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] [clip-path:polygon(5px_0,100%_0,calc(100%-5px)_100%,0_100%)]"
                  >
                    {technology}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="mt-auto flex items-center justify-between gap-4 border-t border-white/15 pt-4">
          <p className="font-mono text-[9px] tracking-[0.18em] text-[#91A8C3]">
            DESIGN <span className="text-[#48B8FF]">→</span> BUILD{" "}
            <span className="text-[#48B8FF]">→</span> SHIP
          </p>
          <span className="font-mono text-[9px] text-[#79D0FF]">0{index + 1}</span>
        </div>
      </div>
  );
}
