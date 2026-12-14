"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  X,
} from "lucide-react";
import Image from "next/image";
import { createPortal } from "react-dom";

import ProjectsScene from "@/components/projects/ProjectsScene";
import GlassButton from "@/components/ui/GlassButton";

import { hasLiveLink, projectSummaryOf, projects } from "./content";

/*
 * Projects as a one-screen overview: six compact cards, each opening a
 * modal with the full story. Card lines live in ./content.
 */
const summaryOf = projectSummaryOf;

const ease = [0.22, 1, 0.36, 1] as const;

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease },
});

interface ProjectsSlideProps {
  onNavigate: (id: "contact") => void;
}

export default function ProjectsSlide({ onNavigate }: ProjectsSlideProps) {
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const close = useCallback(() => {
    // Hand focus back to the card for the project last shown.
    if (openIndex !== null) cardRefs.current[openIndex]?.focus();
    setOpenIndex(null);
  }, [openIndex]);

  return (
    <section
      id="projects"
      className="relative isolate h-full overflow-hidden text-[#F0F6FF]"
    >
      <div className="relative z-10 mx-auto flex h-full max-w-[1500px] items-end px-5 pb-28 pt-16 sm:px-12 sm:pt-20 lg:items-center lg:px-20 lg:pb-28 lg:pt-20">
        <div className="w-full">
          {/* ---------- Header ---------- */}
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <motion.div {...rise(0)} className="flex items-center gap-4">
                <span className="h-px w-10 bg-[#48B8FF]" />
                <p className="font-mono text-[10px] tracking-[0.3em] text-[#72CEFF] sm:text-xs">
                  SELECTED WORK
                </p>
              </motion.div>
              <motion.h2
                {...rise(0.05)}
                className="mt-3 font-display text-[2.1rem] font-bold leading-[1.02] tracking-[-0.055em] text-white drop-shadow-[0_4px_30px_rgba(7,20,38,0.7)] sm:mt-5 sm:text-5xl 2xl:text-6xl"
              >
                Worlds I&apos;ve <span className="text-gradient">built.</span>
              </motion.h2>
            </div>

            <motion.div {...rise(0.12)} className="hidden max-w-sm md:block">
              <p className="text-sm leading-6 text-[#B4C8DC]">
                Real businesses, live today. Open any project to see what it
                does and how it was built.
              </p>
              <button
                type="button"
                onClick={() => onNavigate("contact")}
                className="group mt-3 inline-flex items-center gap-2 text-sm font-medium text-white transition-colors hover:text-[#8BD8FF]"
              >
                Have something similar in mind?
                <ArrowUpRight
                  size={15}
                  className="text-[#8BD8FF] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </button>
            </motion.div>
          </div>

          {/* ---------- Six compact cards on glass ---------- */}
          <div className="relative mt-5 sm:mt-8">
            <ProjectsScene count={projects.length} cardRefs={cardRefs} tint="green" />

            <div className="relative z-10 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3 xl:gap-5">
              {projects.map((project, index) => {
                const summary = summaryOf(project);
                return (
                  <motion.button
                    key={project.id}
                    ref={(element) => {
                      cardRefs.current[index] = element;
                    }}
                    type="button"
                    onClick={() => setOpenIndex(index)}
                    aria-haspopup="dialog"
                    aria-label={`${project.title}: ${summary.line} Open details`}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.15 + index * 0.06, ease }}
                    className="group relative flex items-center gap-3 p-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#79D0FF] sm:gap-4 sm:p-4"
                  >
                    <span className="relative h-12 w-[4.5rem] shrink-0 overflow-hidden rounded-lg border border-white/15 bg-[#0B2138] sm:h-[4.5rem] sm:w-28">
                      <Image
                        src={project.image}
                        alt=""
                        fill
                        sizes="112px"
                        className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-mono text-[9px] tracking-[0.2em] text-[#79D0FF]">
                        0{index + 1} · {summary.category.toUpperCase()}
                      </span>
                      <span className="mt-0.5 block truncate font-display text-base font-semibold tracking-[-0.03em] text-white sm:mt-1 sm:text-lg">
                        {project.title}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-[#B4C8DC] sm:whitespace-normal sm:line-clamp-1">
                        {summary.line}
                      </span>
                    </span>

                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#8BD8FF]/30 text-[#8BD8FF] transition-all duration-300 group-hover:border-[#8BD8FF]/70 group-hover:bg-[#48B8FF]/10">
                      <ArrowUpRight size={14} />
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Portalled to <body> so it sits above the dock and logo, which live
          outside this slide's layer */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {openIndex !== null && (
              <ProjectModal
                key="modal"
                index={openIndex}
                onIndexChange={setOpenIndex}
                onClose={close}
                onStartProject={() => {
                  setOpenIndex(null);
                  onNavigate("contact");
                }}
              />
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}

/* ---------- Modal ---------- */

interface ProjectModalProps {
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  onStartProject: () => void;
}

function ProjectModal({
  index,
  onIndexChange,
  onClose,
  onStartProject,
}: ProjectModalProps) {
  const project = projects[index];
  const summary = summaryOf(project);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const step = useCallback(
    (direction: 1 | -1) =>
      onIndexChange((index + direction + projects.length) % projects.length),
    [index, onIndexChange]
  );

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  // Escape closes; arrows move between projects. Captured on window so the
  // slide switcher underneath doesn't also react to the arrows.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      } else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.stopPropagation();
        step(event.key === "ArrowRight" ? 1 : -1);
      } else if (event.key === "Tab" && dialogRef.current) {
        // Keep focus inside the dialog.
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])'
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose, step]);

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-end justify-center p-3 sm:items-center sm:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close project"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-[#030b16]/70 backdrop-blur-md"
      />

      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        transition={{ duration: 0.4, ease }}
        className="relative flex max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#B7E5FF]/20 bg-[linear-gradient(160deg,rgba(28,62,72,0.92),rgba(10,28,44,0.94)_55%,rgba(7,20,38,0.96))] shadow-[0_30px_120px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.12)] sm:max-h-[calc(100dvh-4rem)]"
      >
        {/* Preview */}
        <div className="relative aspect-[2/1] max-h-[34dvh] w-full shrink-0 overflow-hidden border-b border-white/10 bg-[#0B2138] sm:aspect-[2.2/1]">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={project.id}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease }}
            >
              <Image
                src={project.image}
                alt={`${project.title} preview`}
                fill
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-cover object-top"
                priority
              />
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a1c2c] via-transparent to-transparent" />

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close project"
            className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full border border-white/20 bg-[#071426]/70 text-white backdrop-blur-md transition-colors hover:bg-[#071426]/90 focus-visible:outline-2 focus-visible:outline-[#79D0FF]"
          >
            <X size={16} />
          </button>
        </div>

        {/* Details */}
        <div className="overflow-y-auto overscroll-contain p-5 sm:p-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
              transition={{ duration: 0.3, ease }}
            >
              <p className="font-mono text-[9px] tracking-[0.22em] text-[#79D0FF] sm:text-[10px]">
                PROJECT / 0{index + 1} · {summary.category.toUpperCase()}
              </p>
              <h3
                id="project-modal-title"
                className="mt-2 font-display text-2xl font-semibold tracking-[-0.04em] text-white sm:text-3xl"
              >
                {project.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-[#C9DBEC] sm:text-base">
                {project.description}
              </p>

              <p className="mt-5 font-mono text-[9px] tracking-[0.22em] text-[#91A8C3]">
                BUILT WITH
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {project.tech.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-[#B7E5FF]/20 bg-white/[0.04] px-3 py-1 font-mono text-[10px] tracking-wide text-[#D0E5F7]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
            {hasLiveLink(project) && (
              <GlassButton
                href={project.href}
                target="_blank"
                rel="noreferrer"
                color="#48B8FF"
                icon={<ExternalLink size={15} />}
              >
                Visit live site
              </GlassButton>
            )}
            <GlassButton icon={<ArrowUpRight size={16} />} onClick={onStartProject}>
              Start a similar project
            </GlassButton>

            <div className="ml-auto flex items-center gap-2">
              <span className="font-mono text-[10px] text-[#91A8C3]">
                {index + 1} / {projects.length}
              </span>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous project"
                className="flex size-9 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-[#79D0FF]"
              >
                <ArrowLeft size={15} />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next project"
                className="flex size-9 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-[#79D0FF]"
              >
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
