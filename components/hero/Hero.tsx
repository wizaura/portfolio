"use client";

import { motion } from "motion/react";
import { ArrowDown, ArrowUpRight, Mail } from "lucide-react";

import HeroNavigation from "./HeroNavigation";
import GlassUniverse from "./GlassUniverse";
import GlassButton from "@/components/ui/GlassButton";

export default function Hero() {
  return (
    <section
  id="home"
  className="midnight-hero relative isolate min-h-[100svh] overflow-hidden bg-[#071426]"
>
  {/* Full-screen glass universe */}
  <GlassUniverse />

  {/* Starry cosmic background */}
  <div
    aria-hidden="true"
    className="starfield-bg pointer-events-none absolute inset-0 z-[1]"
  />

  {/* Blue atmospheric lighting */}
  <div className="pointer-events-none absolute inset-0 z-[2]">
    <div className="absolute -left-40 top-0 size-[600px] rounded-full bg-[#142D4E]/30 blur-[150px]" />

    <div className="absolute right-0 top-1/4 size-[500px] rounded-full bg-[#48B8FF]/10 blur-[150px]" />

    <div className="absolute inset-0 hidden bg-gradient-to-r from-[#071426]/75 via-[#071426]/10 to-transparent lg:block" />

    <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/90 via-[#071426]/45 via-50% to-transparent lg:hidden" />

    <div className="absolute inset-0 hidden bg-gradient-to-t from-[#071426]/55 via-transparent to-[#071426]/15 lg:block" />

    <div className="absolute inset-0 hidden bg-[radial-gradient(ellipse_at_75%_45%,transparent_30%,rgba(7,20,38,0.22)_100%)] lg:block" />
  </div>

      {/* Navigation */}
      <HeroNavigation />

      {/* Hero content.
          Below lg the portrait occupies the top of the screen, so the text
          is pushed down and aligned to the bottom. The padding-top calc must
          match the portrait box in GlassUniverse (76px from the top, height
          min(38svh, 95vw)). */}
      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1500px] items-end px-6 pb-16 pt-[calc(76px+min(38svh,95vw)+0.5rem)] md:px-12 lg:items-center lg:px-20 lg:pb-28 lg:pt-36">
        <motion.div
          initial={{ opacity: 0, x: -55, filter: "blur(10px)" }}
          animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.2, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-20 w-full max-w-[650px]"
        >

          <p className="mb-4 font-mono text-xs tracking-[0.35em] text-[#48B8FF] [text-shadow:0_1px_12px_rgba(7,20,38,0.9)] lg:mb-5">
            HELLO, I&apos;M
          </p>

          {/* Name.
              drop-shadow (not text-shadow) because the gradient text uses
              background-clip: text, and text-shadow would muddy it. */}
          <h1 className="font-display text-6xl font-bold leading-[0.98] tracking-[-0.065em] text-white drop-shadow-[0_4px_30px_rgba(7,20,38,0.7)] sm:text-7xl md:text-8xl xl:text-[110px]">
            MELBIN
            <br />
            <span className="text-gradient">MATHEW.</span>
          </h1>

          {/* Role */}
          <div className="mt-6 flex items-center gap-4 lg:mt-9">
            <span className="h-px w-12 bg-[#48B8FF]" />

            <span className="font-mono text-xs tracking-[0.22em] text-[#D0E5F7] [text-shadow:0_1px_12px_rgba(7,20,38,0.9)]">
              FULL STACK DEVELOPER
            </span>
          </div>

          {/* Description */}
          <p className="mt-6 max-w-lg text-sm leading-7 text-[#B4C8DC] [text-shadow:0_2px_24px_rgba(7,20,38,0.85)] md:text-base md:leading-8 lg:mt-8">
            I build meaningful digital experiences, engineer scalable products
            and turn ambitious ideas into reality through code, creativity and
            technology.
          </p>

          {/* CTA buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-4 lg:mt-10">
            <GlassButton
              href="#projects"
              color="#48B8FF"
              icon={<ArrowUpRight size={17} />}
            >
              Explore my universe
            </GlassButton>

            <GlassButton
              href="mailto:your-email@example.com"
              icon={<Mail size={16} />}
            >
              Get in touch
            </GlassButton>
          </div>

        </motion.div>
      </div>

      {/* Scroll indicator (hidden on small screens, where it would collide
          with the text) */}
      <div className="absolute bottom-7 left-1/2 z-30 hidden -translate-x-1/2 flex-col items-center gap-3 lg:flex">
        <span className="font-mono text-[9px] tracking-[0.3em] text-[#91A8C3]">
          SCROLL TO EXPLORE
        </span>

        <motion.div
          animate={{ y: [0, 7, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <ArrowDown size={17} className="text-[#48B8FF]" />
        </motion.div>
      </div>
    </section>
  );
}