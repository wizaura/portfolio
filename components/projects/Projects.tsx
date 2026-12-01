"use client";

import { useRef } from "react";
import { motion } from "motion/react";
import { ExternalLink } from "lucide-react";
import Image from "next/image";

import GlassButton from "@/components/ui/GlassButton";
import { projects, type Project } from "./projects-data";
import ProjectsScene from "./ProjectsScene";

interface ProjectCardProps {
  project: Project;
  index: number;
  /** Lets the glass scene find this card and place a slab exactly behind it. */
  cardRef: (element: HTMLDivElement | null) => void;
}

function ProjectCard({ project, index, cardRef }: ProjectCardProps) {
  const hasLiveLink = project.href && !project.href.includes("example.com");

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.65, delay: (index % 3) * 0.09, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      {/* The card itself has no background: the glass is the 3D slab behind
          it (see ProjectsScene), the same glass as the shards. */}
      <div
        ref={cardRef}
        className="group relative isolate h-full min-h-[440px] p-3 sm:p-4"
      >
        <article className="relative z-10 flex h-full flex-col">
          <div
            className="relative aspect-[2/1] overflow-hidden rounded-xl border border-white/15 bg-[#0B2138]"
          >
            <Image
              src={project.image}
              alt={`${project.title} preview`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          </div>

          <div className="flex flex-1 flex-col pb-2 px-6 pt-6 sm:pt-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[9px] tracking-[0.22em] text-[#79D0FF] [text-shadow:0_1px_12px_rgba(7,20,38,0.9)]">
                  PROJECT / 0{index + 1}
                </p>
                <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.04em] text-white [text-shadow:0_2px_24px_rgba(7,20,38,0.8)] sm:text-[24px]">
                  {project.title}
                </h3>
              </div>
              {hasLiveLink && (
                <GlassButton
                  href={project.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Visit ${project.title}`}
                  size="sm"
                  radius={12}
                  color="#48B8FF"
                  className="mt-1 !size-10 !p-0"
                  icon={<ExternalLink size={15} />}
                >
                  <span className="sr-only">Open {project.title}</span>
                </GlassButton>
              )}
            </div>

            <p className="mt-3 max-w-md text-sm leading-6 text-justify text-[#B4C8DC] [text-shadow:0_2px_20px_rgba(7,20,38,0.85)]">
              {project.description}
            </p>

            <div className="mt-auto flex flex-wrap gap-2 pt-6">
              {project.tech.slice(0, 4).map((technology) => (
                <span
                  key={technology}
                  className="rounded-full border border-white/15 bg-white/[0.035] px-3 py-1.5 font-mono text-[9px] tracking-wide text-[#D0E5F7]"
                >
                  {technology}
                </span>
              ))}
            </div>
          </div>
        </article>
      </div>
    </motion.div>
  );
}

export default function Projects() {
  // The glass scene reads these to put one slab behind each card.
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  return (
    <section
      id="projects"
      className="relative isolate overflow-hidden px-6 py-24 text-[#F0F6FF] sm:px-12 sm:py-32 lg:px-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_24%,rgba(27,117,187,0.18),transparent_58%),linear-gradient(180deg,rgba(7,20,38,0.12),rgba(7,20,38,0.42))]"
      />

      <div className="relative z-10 mx-auto max-w-[1500px]">
        <div className="mb-12 flex flex-col justify-between gap-8 md:mb-16 md:flex-row md:items-end">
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
                SELECTED WORK / PROJECTS
              </p>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.06 }}
              className="mt-6 font-display text-5xl font-bold leading-[0.98] tracking-[-0.065em] text-white drop-shadow-[0_4px_28px_rgba(7,20,38,0.8)] sm:text-7xl lg:text-8xl"
            >
              Worlds I&apos;ve <span className="text-gradient">built.</span>
            </motion.h2>
          </div>

          <p className="max-w-sm text-sm leading-7 text-[#B4C8DC] [text-shadow:0_2px_20px_rgba(7,20,38,0.85)] sm:text-base sm:leading-8">
            A closer look at the ideas, interfaces, and systems brought to life
            through thoughtful design and engineering.
          </p>
        </div>

        {/* The glass scene sits behind the grid. The wrapper must be
            positioned, and the grid must sit above the scene. */}
        <div className="relative">
          <ProjectsScene count={projects.length} cardRefs={cardRefs} />

          <div className="relative z-10 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7">
            {projects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                cardRef={(element) => {
                  cardRefs.current[index] = element;
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
