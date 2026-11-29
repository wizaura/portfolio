"use client";

import { motion } from "motion/react";

import GlassShards, { type ShardLink } from "./GlassShards";

// Defined outside the component so the array stays stable between renders.
const socialLinks: ShardLink[] = [
  {
    kind: "linkedin",
    label: "LinkedIn",
    href: "https://linkedin.com/in/melbinmathewm",
  },
  {
    kind: "github",
    label: "GitHub",
    href: "https://github.com/melbinmathewm",
  },
  {
    kind: "instagram",
    label: "Instagram",
    href: "https://instagram.com/melbinmathewm",
  },
  {
    kind: "resume",
    label: "Resume",
    href: "/resume.pdf",
  },
];

export default function About() {
  return (
    <section
      id="about"
      className="relative isolate min-h-[100svh] overflow-hidden text-[#F0F6FF]"
    >
      {/* Glass shards: each social logo lives in its own shard, with a few
          small shards floating around them */}
      <GlassShards links={socialLinks} />

      {/* Readability: desktop darkens the text side, phones and tablets
          darken from the bottom where the text sits */}
      <div className="pointer-events-none absolute inset-0 z-[1]">
        <div className="absolute inset-0 hidden bg-gradient-to-r from-[#071426]/80 via-[#071426]/30 to-transparent lg:block" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/90 via-[#071426]/45 via-50% to-transparent lg:hidden" />
      </div>

      {/* Content.
          The wrapper ignores pointer events so the logo shards underneath
          stay clickable; only the text column accepts them.
          Below lg the shards occupy the top of the section, so the text is
          pushed down. The padding-top calc must match the shard area in
          GlassShards (60px from the top). */}
      <div className="pointer-events-none relative z-10 mx-auto flex min-h-[100svh] max-w-[1500px] items-end px-6 pb-16 pt-[calc(60px+min(30svh,100vw)+3.5rem)] md:px-12 md:pt-[calc(60px+min(36svh,100vw)+3.5rem)] lg:items-center lg:px-20 lg:pb-24 lg:pt-32">
        <div className="pointer-events-auto w-full max-w-[620px]">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-4"
          >
            <span className="h-px w-10 bg-[#48B8FF]" />
            <p className="font-mono text-[10px] tracking-[0.3em] text-[#48B8FF] sm:text-xs">
              ABOUT
            </p>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, x: -35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 font-display text-5xl font-bold leading-[0.98] tracking-[-0.065em] text-white drop-shadow-[0_4px_30px_rgba(7,20,38,0.7)] sm:text-7xl lg:mt-8 lg:text-8xl xl:text-[96px]"
          >
            I BUILD
            <br />
            <span className="text-gradient">BEYOND</span>
            <br />
            THE CODE.
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="mt-6 max-w-lg text-sm leading-7 text-[#B4C8DC] [text-shadow:0_2px_24px_rgba(7,20,38,0.85)] sm:text-base sm:leading-8 lg:mt-8"
          >
            I&apos;m Melbin Mathew, a Full Stack Developer passionate about
            engineering digital experiences and building products that solve
            meaningful problems. I combine thoughtful design with robust
            engineering to bring ideas to life.
          </motion.p>
        </div>
      </div>
    </section>
  );
}
