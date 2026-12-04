"use client";

import { motion } from "motion/react";
import { ArrowUpRight, Code2, Mail, Search, Smartphone } from "lucide-react";
import type { ReactNode } from "react";

// TODO: replace with your real email.
export const CONTACT_EMAIL = "melbinmathew.dev@gmail.com";

const services: {
  title: string;
  description: string;
  points: string[];
  icon: ReactNode;
}[] = [
  {
    title: "SEO Specialist",
    description:
      "Be found where people look: in search results and in AI answers.",
    points: ["Technical SEO", "Content strategy", "Schema", "AI visibility"],
    icon: <Search size={19} strokeWidth={1.6} />,
  },
  {
    title: "Full Stack Development",
    description:
      "Complete web products, from the interface to the API, database and deployment.",
    points: ["React & Next.js", "Node & NestJS", "Databases", "Cloud"],
    icon: <Code2 size={19} strokeWidth={1.6} />,
  },
  {
    title: "App Development",
    description:
      "Mobile and web apps built around real users, with a solid backend behind them.",
    points: ["Mobile & web", "Authentication", "APIs", "Real-time"],
    icon: <Smartphone size={19} strokeWidth={1.6} />,
  },
];

export default function ContactServices() {
  return (
    <div className="relative flex h-full flex-col p-6 sm:p-9">
      <div className="flex items-center justify-between gap-4">
        <p className="font-mono text-[10px] tracking-[0.24em] text-[#79D0FF] [text-shadow:0_1px_12px_rgba(7,20,38,0.9)]">
          HOW I CAN HELP
        </p>
        <span className="flex items-center gap-2 font-mono text-[9px] tracking-[0.15em] text-[#B4C8DC] [text-shadow:0_1px_12px_rgba(7,20,38,0.9)]">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#69D9C5] opacity-60" />
            <span className="relative size-1.5 rounded-full bg-[#69D9C5] shadow-[0_0_10px_#69D9C5]" />
          </span>
          OPEN TO NEW PROJECTS
        </span>
      </div>

      <ul className="mt-8">
        {services.map((service, index) => (
          <motion.li
            key={service.title}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.5, delay: index * 0.08 }}
            className="flex gap-5 border-t border-[#B7E5FF]/15 py-6 first:border-t-0 first:pt-0"
          >
            {/* Icon on a small shard-shaped tile */}
            <span className="flex size-12 shrink-0 items-center justify-center bg-[linear-gradient(145deg,rgba(183,229,255,0.24),rgba(72,184,255,0.1)_50%,rgba(7,20,38,0.5))] text-[#C5EDFF] shadow-[0_0_24px_rgba(72,184,255,0.18)] [clip-path:polygon(18%_0,82%_0,100%_24%,90%_82%,62%_100%,0_76%,0_20%)]">
              {service.icon}
            </span>

            <div className="min-w-0">
              <h3 className="font-display text-xl font-semibold tracking-[-0.03em] text-white [text-shadow:0_2px_24px_rgba(7,20,38,0.8)]">
                {service.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#B4C8DC] [text-shadow:0_2px_20px_rgba(7,20,38,0.85)]">
                {service.description}
              </p>
              <p className="mt-3 font-mono text-[9px] tracking-[0.16em] text-[#91A8C3]">
                {service.points.map((point, i) => (
                  <span key={point}>
                    {i > 0 && <span className="mx-2 text-[#48B8FF]">/</span>}
                    {point.toUpperCase()}
                  </span>
                ))}
              </p>
            </div>
          </motion.li>
        ))}
      </ul>

      <div className="mt-auto border-t border-[#B7E5FF]/15 pt-6">
        <p className="font-mono text-[9px] tracking-[0.22em] text-[#91A8C3]">
          PREFER EMAIL?
        </p>
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="group mt-3 inline-flex items-center gap-3 text-base text-white transition-colors hover:text-[#79D0FF] sm:text-lg"
        >
          <Mail size={18} className="text-[#48B8FF]" />
          {CONTACT_EMAIL}
          <ArrowUpRight
            size={16}
            className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </a>
        <p className="mt-3 text-xs leading-6 text-[#91A8C3]">
          Usually replies within a day.
        </p>
      </div>
    </div>
  );
}