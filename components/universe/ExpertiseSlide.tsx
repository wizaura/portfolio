"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Check,
  Cloud,
  Database,
  FolderOpen,
  MonitorSmartphone,
  Server,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

import ExpertiseScene from "@/components/capabilities/ExpertiseScene";
import GlassButton from "@/components/ui/GlassButton";

import { expertiseAreas, promises, type ExpertiseArea } from "./content";

/*
 * Expertise, written for clients: what each area does for their business,
 * what they get, and the tools behind it (as proof, not the headline).
 */
const icons: Record<ExpertiseArea["id"], LucideIcon> = {
  websites: MonitorSmartphone,
  platforms: Server,
  data: Database,
  cloud: Cloud,
};

type Area = ExpertiseArea & { icon: LucideIcon };
const areas: Area[] = expertiseAreas.map((area) => ({ ...area, icon: icons[area.id] }));

const ROTATE_MS = 7000;

/**
 * Renders every area's version of a line in the same grid cell, showing only
 * the active one. The cell is as tall as the longest version, so the content
 * below sits at the same height for every area, at any screen width.
 */
function Stacked({
  activeIndex,
  render,
}: {
  activeIndex: number;
  render: (area: Area) => ReactNode;
}) {
  return (
    <div className="grid">
      {areas.map((area, index) => (
        <div
          key={area.id}
          aria-hidden={index !== activeIndex}
          className={`col-start-1 row-start-1 ${index === activeIndex ? "" : "invisible"}`}
        >
          {render(area)}
        </div>
      ))}
    </div>
  );
}
const ease = [0.22, 1, 0.36, 1] as const;

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease },
});

interface ExpertiseSlideProps {
  onNavigate: (id: "projects" | "contact") => void;
}

export default function ExpertiseSlide({ onNavigate }: ExpertiseSlideProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  // Areas rotate on their own until the visitor picks one.
  const [autoplay, setAutoplay] = useState(true);
  const reduce = useReducedMotion();
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const active = areas[activeIndex];
  const rotating = autoplay && !reduce;

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(
      () => setActiveIndex((index) => (index + 1) % areas.length),
      ROTATE_MS
    );
    return () => window.clearTimeout(timer);
  }, [rotating, activeIndex]);

  const choose = (index: number) => {
    setAutoplay(false);
    setActiveIndex(index);
  };

  return (
    <section
      id="skills"
      className="relative isolate h-full overflow-hidden text-[#F0F6FF]"
    >
      <div className="relative z-10 mx-auto flex h-full max-w-[1500px] items-end px-5 pb-28 pt-16 sm:px-12 sm:pt-20 lg:items-center lg:px-20 lg:pb-28 lg:pt-20">
        <div className="grid w-full items-center gap-5 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 xl:gap-20">
          {/* ---------- Left: the pitch ---------- */}
          <div className="max-w-[640px]">
            <motion.div {...rise(0)} className="flex items-center gap-4">
              <span className="h-px w-10 bg-[#48B8FF]" />
              <p className="font-mono text-[10px] tracking-[0.3em] text-[#72CEFF] sm:text-xs">
                EXPERTISE
              </p>
            </motion.div>

            <motion.h2
              {...rise(0.05)}
              className="mt-3 font-display text-[2.1rem] font-bold leading-[1.02] tracking-[-0.055em] text-white drop-shadow-[0_4px_30px_rgba(7,20,38,0.7)] sm:mt-5 sm:text-5xl 2xl:text-6xl"
            >
              Everything your product needs,
              <span className="text-gradient"> under one roof.</span>
            </motion.h2>

            <motion.p
              {...rise(0.12)}
              className="mt-4 hidden max-w-xl text-base leading-7 text-[#B4C8DC] [text-shadow:0_2px_24px_rgba(7,20,38,0.85)] sm:block"
            >
              From the screen your customers touch to the cloud it runs on, I
              plan, design and build every layer, so your website or app feels
              premium and runs smoothly.
            </motion.p>

            {/* Area picker: tabs on laptops, a compact row on phones */}
            <motion.div
              {...rise(0.18)}
              role="tablist"
              aria-label="Areas of expertise"
              className="mt-4 grid grid-cols-4 gap-1.5 sm:mt-6 sm:grid-cols-2 sm:gap-x-4 sm:gap-y-1"
            >
              {areas.map((area, index) => {
                const Icon = area.icon;
                const selected = index === activeIndex;
                return (
                  <button
                    key={area.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => choose(index)}
                    className={`group relative flex min-h-11 flex-col items-center justify-center gap-1 overflow-hidden rounded-lg border px-1 py-2 text-[10px] font-medium transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#79D0FF] sm:min-h-12 sm:flex-row sm:justify-start sm:gap-3 sm:rounded-none sm:border-0 sm:border-b sm:px-2 sm:py-3 sm:text-sm ${
                      selected
                        ? "border-[#8BD8FF]/60 bg-[linear-gradient(90deg,rgba(72,184,255,0.14),rgba(72,184,255,0.03)_75%,transparent)] text-white sm:border-[#8BD8FF]/40"
                        : "border-white/12 text-[#C9DBEC] hover:bg-white/[0.03] hover:text-white sm:border-white/15"
                    }`}
                  >
                    <span className="hidden font-mono text-[9px] tracking-wider text-[#79D0FF] sm:inline">
                      0{index + 1}
                    </span>
                    <Icon size={15} className="shrink-0 text-[#8AD5FF]" />
                    <span className="sm:hidden">{area.short}</span>
                    <span className="hidden min-w-0 flex-1 truncate text-left sm:inline">
                      {area.label}
                    </span>

                    {/* Progress line while the areas rotate on their own */}
                    {selected && (
                      <motion.span
                        key={`${area.id}-${rotating}`}
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-px origin-left bg-[#8BD8FF]"
                        initial={{ scaleX: rotating ? 0 : 1 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: rotating ? ROTATE_MS / 1000 : 0,
                          ease: "linear",
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </motion.div>

            {/* Why work with me (laptops) */}
            <motion.ul
              {...rise(0.24)}
              className="mt-5 hidden flex-wrap gap-x-5 gap-y-2 lg:flex"
            >
              {promises.map((promise) => (
                <li
                  key={promise}
                  className="flex items-center gap-1.5 whitespace-nowrap text-[11px] text-[#B4C8DC]"
                >
                  <Sparkles size={13} className="text-[#8AD5FF]" />
                  {promise}
                </li>
              ))}
            </motion.ul>

            <motion.div
              {...rise(0.3)}
              className="mt-6 hidden flex-wrap items-center gap-3 lg:flex"
            >
              <GlassButton
                color="#48B8FF"
                icon={<ArrowUpRight size={17} />}
                onClick={() => onNavigate("contact")}
              >
                Start your project
              </GlassButton>
              {/* Wide screens only: at ~1024px the pair wraps into the dock,
                  and Projects is in the dock anyway */}
              <div className="hidden xl:block">
                <GlassButton
                  icon={<FolderOpen size={16} />}
                  onClick={() => onNavigate("projects")}
                >
                  See my work
                </GlassButton>
              </div>
            </motion.div>
          </div>

          {/* ---------- Right: the glass card for the chosen area ---------- */}
          <div className="relative">
            <ExpertiseScene cardRefs={cardRefs} tint="green" />
            <motion.div
              ref={(element) => {
                cardRefs.current[0] = element;
              }}
              initial={{ opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.75, delay: 0.12, ease }}
              className="relative z-10 p-2 sm:p-4"
            >
              <div className="flex min-h-[300px] flex-col p-5 sm:min-h-[430px] sm:p-8">
                <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-3 sm:pb-4">
                  <p className="font-mono text-[9px] tracking-[0.24em] text-[#79D0FF] sm:text-[10px]">
                    EXPERTISE / 0{activeIndex + 1}
                  </p>
                  <span className="flex items-center gap-2 font-mono text-[9px] tracking-[0.15em] text-[#B4C8DC]">
                    <span className="size-1.5 rounded-full bg-[#69D9C5] shadow-[0_0_10px_#69D9C5]" />
                    {active.label.toUpperCase()}
                  </span>
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -6, filter: "blur(4px)", transition: { duration: 0.15 } }}
                    transition={{ duration: 0.35, ease }}
                    aria-live="polite"
                    className="mt-4 sm:mt-6"
                  >
                    <Stacked
                      activeIndex={activeIndex}
                      render={(area) => (
                        <h3 className="font-display text-2xl font-semibold leading-tight tracking-[-0.04em] text-white [text-shadow:0_2px_24px_rgba(7,20,38,0.8)] sm:text-3xl">
                          {area.headline}
                        </h3>
                      )}
                    />
                    <Stacked
                      activeIndex={activeIndex}
                      render={(area) => (
                        <p className="mt-2 text-sm leading-6 text-[#B4C8DC] sm:mt-3 sm:leading-7">
                          {area.description}
                        </p>
                      )}
                    />

                    <p className="mt-4 font-mono text-[9px] tracking-[0.22em] text-[#91A8C3] sm:mt-6">
                      WHAT YOU GET
                    </p>
                    <ul className="mt-2 space-y-1.5 sm:mt-3 sm:space-y-2">
                      {active.deliverables.map((item) => (
                        <li key={item} className="flex items-center gap-2.5 text-sm text-[#E2EEFA]">
                          <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-[#69D9C5]/15 text-[#69D9C5]">
                            <Check size={11} strokeWidth={3} />
                          </span>
                          {item}
                        </li>
                      ))}
                    </ul>

                    {/* Tools: laptops and tablets only, phones keep the card short */}
                    <div className="mt-6 hidden flex-wrap gap-2 sm:flex">
                      {active.tools.map((tool) => (
                        <span
                          key={tool}
                          className="border border-[#B7E5FF]/20 bg-[linear-gradient(145deg,rgba(183,229,255,0.1),rgba(255,255,255,0.025)_55%,rgba(72,184,255,0.07))] px-2.5 py-1 font-mono text-[9px] tracking-wide text-[#D0E5F7] [clip-path:polygon(5px_0,100%_0,calc(100%-5px)_100%,0_100%)] sm:px-3 sm:py-1.5 sm:text-[10px]"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* The ask, on every area */}
                <button
                  type="button"
                  onClick={() => onNavigate("contact")}
                  className="group mt-auto flex items-center justify-between gap-4 border-t border-white/15 pt-4 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#79D0FF]"
                >
                  <span>
                    <span className="block font-mono text-[9px] tracking-[0.2em] text-[#91A8C3]">
                      HAVE A PROJECT IN MIND?
                    </span>
                    <span className="mt-1 block text-sm font-medium text-white transition-colors group-hover:text-[#8BD8FF]">
                      Let&apos;s talk about yours
                    </span>
                  </span>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#8BD8FF]/40 text-[#8BD8FF] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                    <ArrowUpRight size={16} />
                  </span>
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
