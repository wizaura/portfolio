
"use client";

import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";

import GlassButton, {
  GlassPanel,
} from "@/components/ui/GlassButton";

const links = [
  ["About", "#about"],
  ["Expertise", "#skills"],
  ["Projects", "#projects"],
];

export default function HeroNavigation() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="fixed inset-x-0 top-0 z-50 px-5 py-5 md:px-12 md:py-7"
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4">

        {/* LOGO */}
        <a href="#home" className="flex shrink-0 items-center gap-3">
          <GlassPanel
            color="#48B8FF"
            radius={12}
            interactive={false}
            className="flex size-12 items-center justify-center"
            contentClassName="flex size-full items-center justify-center"
          >
            <Image
              src="/images/logo.png"
              alt=""
              width={40}
              height={40}
              className="size-full object-contain px-1"
              fetchPriority="high"
            />
          </GlassPanel>

          <div className="leading-tight">
            <p className="font-display text-sm font-bold tracking-[0.2em] text-white">
              MELBIN MATHEW<span className="text-[#48B8FF]">.</span>
            </p>

            <p className="mt-1 text-[9px] tracking-[0.2em] text-[#91A8C3]">
              FULL STACK DEVELOPER
            </p>
          </div>
        </a>

        {/* DESKTOP NAVIGATION */}
        <GlassPanel
          color="#48B8FF"
          radius={12}
          interactive={false}
          className="hidden px-3 py-2 md:block"
          contentClassName="flex items-center gap-1"
        >
          {links.map(([label, href]) => (
            <a
              key={label}
              href={href}
              className="rounded-lg px-5 py-2.5 text-sm font-medium text-[#D0E5F7] transition-all duration-300 hover:bg-white/[0.08] hover:text-white"
            >
              {label}
            </a>
          ))}
        </GlassPanel>

        {/* CTA */}
        <GlassButton
          href="#contact"
          color="#48B8FF"
          size="md"
          radius={10}
          icon={<ArrowUpRight size={15} />}
          className="shrink-0"
        >
          Let's talk
        </GlassButton>

      </nav>
    </motion.header>
  );
}
