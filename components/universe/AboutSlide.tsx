"use client";

import { motion } from "motion/react";
import {
  AppWindow,
  ArrowUpRight,
  FolderOpen,
  Globe,
  Search,
  Smartphone,
  type LucideIcon,
} from "lucide-react";

import GlassShards, { type ShardLink } from "@/components/about/GlassShards";
import { projects } from "@/components/projects/projects-data";
import GlassButton from "@/components/ui/GlassButton";

import { processSteps, socialLinks as contentLinks } from "./content";

// Defined outside the component so the array stays stable between renders.
const socialLinks: ShardLink[] = [...contentLinks];

// What a client can hire me for, in their words rather than tech words.
// `short` is used on phones, where the tiles are narrow.
const offers: { label: string; short?: string; icon: LucideIcon }[] = [
  { label: "Business websites", icon: Globe },
  { label: "Web apps & platforms", short: "Web apps", icon: AppWindow },
  { label: "Mobile apps", icon: Smartphone },
  { label: "SEO & growth", icon: Search },
];

const steps = processSteps;

const ease = [0.22, 1, 0.36, 1] as const;

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease },
});

interface AboutSlideProps {
  onNavigate: (id: "projects" | "contact") => void;
}

export default function AboutSlide({ onNavigate }: AboutSlideProps) {
  return (
    <section
      id="about"
      className="relative isolate h-full overflow-hidden text-[#F0F6FF]"
    >
      {/* Social links live in the glass shards (top on phones, right on laptops) */}
      <GlassShards links={socialLinks} size={0.8} tint="green" />

      <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1500px] items-end px-6 pb-28 pt-20 sm:px-12 lg:items-center lg:px-20 lg:pb-28 lg:pt-24">
        <div className="pointer-events-auto w-full max-w-[640px]">
          {/* Eyebrow + availability */}
          <motion.div {...rise(0)} className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="h-px w-10 bg-[#48B8FF]" />
            <p className="font-mono text-[10px] tracking-[0.3em] text-[#48B8FF] sm:text-xs">
              ABOUT
            </p>
            <span className="flex items-center gap-2 font-mono text-[9px] tracking-[0.15em] text-[#B4C8DC] [text-shadow:0_1px_12px_rgba(7,20,38,0.9)]">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#69D9C5] opacity-60" />
                <span className="relative size-1.5 rounded-full bg-[#69D9C5] shadow-[0_0_10px_#69D9C5]" />
              </span>
              OPEN TO NEW PROJECTS
            </span>
          </motion.div>

          {/* The offer, said plainly */}
          <motion.h2
            initial={{ opacity: 0, x: -35 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.05, ease }}
            className="mt-3 font-display text-[2.6rem] font-bold leading-[0.98] tracking-[-0.06em] text-white drop-shadow-[0_4px_30px_rgba(7,20,38,0.7)] sm:mt-5 sm:text-6xl 2xl:text-7xl"
          >
            I BUILD YOUR
            <br />
            <span className="text-gradient">WEBSITE & APP.</span>
          </motion.h2>

          <motion.p
            {...rise(0.15)}
            className="mt-3 max-w-xl text-sm leading-6 text-[#B4C8DC] [text-shadow:0_2px_24px_rgba(7,20,38,0.85)] sm:mt-6 sm:text-base sm:leading-7"
          >
            <span className="sm:hidden">
              I design, build and launch fast, search-friendly websites and
              apps for businesses.
            </span>
            <span className="hidden sm:inline">
              I&apos;m Melbin, a full stack developer who designs, builds and
              launches websites and apps for businesses: fast, easy to use and
              made to be found on Google.
            </span>
            <span className="hidden sm:inline">
              {" "}
              One person from first sketch to launch, so nothing gets lost
              between designer and developer.
            </span>
          </motion.p>

          {/* What you can hire me for */}
          <motion.ul
            {...rise(0.25)}
            className="mt-4 grid grid-cols-2 gap-2 sm:mt-6 sm:gap-2.5"
          >
            {offers.map(({ label, short, icon: Icon }) => (
              <li
                key={label}
                className="flex items-center gap-2.5 rounded-xl border border-[#B7E5FF]/15 bg-[linear-gradient(135deg,rgba(183,229,255,0.1),rgba(72,184,255,0.03)_60%,rgba(7,20,38,0.25))] px-3 py-2 text-xs font-medium text-[#E2EEFA] backdrop-blur-sm sm:text-sm"
              >
                <Icon size={16} className="shrink-0 text-[#8AD5FF]" />
                <span className={short ? "hidden sm:inline" : undefined}>{label}</span>
                {short && <span className="sm:hidden">{short}</span>}
              </li>
            ))}
          </motion.ul>

          {/* Proof: real client work */}
          <motion.div
            {...rise(0.35)}
            className="mt-4 flex items-center gap-3.5 sm:mt-6"
          >
            <span className="font-display text-3xl font-bold leading-none tracking-[-0.05em] text-white sm:text-4xl">
              10+
            </span>
            <div className="min-w-0">
              <p className="font-mono text-[9px] tracking-[0.2em] text-[#79D0FF] sm:text-[10px]">
                CLIENTS SERVED
              </p>
              <p className="mt-1 text-xs leading-5 text-[#91A8C3]">
                {/* Phones show fewer names so "and more" is never cut off */}
                <span className="sm:hidden">
                  {projects.slice(0, 3).map((project) => project.title).join(" · ")}
                </span>
                <span className="hidden sm:inline">
                  {projects.map((project) => project.title).join(" · ")}
                </span>{" "}
                and more
              </p>
            </div>
          </motion.div>

          {/* How working together goes (laptops only, phones are tight) */}
          <motion.p
            {...rise(0.4)}
            className="mt-5 hidden font-mono text-[10px] tracking-[0.2em] text-[#91A8C3] lg:block"
          >
            {steps.map((step, i) => (
              <span key={step}>
                {i > 0 && <span className="mx-2.5 text-[#48B8FF]">→</span>}
                {step.toUpperCase()}
              </span>
            ))}
          </motion.p>

          {/* Next step */}
          <motion.div
            {...rise(0.45)}
            className="mt-4 flex flex-wrap items-center gap-3 sm:mt-6"
          >
            <GlassButton
              color="#48B8FF"
              icon={<ArrowUpRight size={17} />}
              onClick={() => onNavigate("contact")}
            >
              Start your project
            </GlassButton>
            {/* Phones already have Projects in the dock */}
            <div className="hidden sm:block">
              <GlassButton
                icon={<FolderOpen size={16} />}
                onClick={() => onNavigate("projects")}
              >
                See my work
              </GlassButton>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
