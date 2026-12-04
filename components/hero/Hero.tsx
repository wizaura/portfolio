
"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Mail, Zap } from "lucide-react";

import GlassButton from "@/components/ui/GlassButton";
import StartupLoader from "./StartupLoader";
import GlassUniverse from "./GlassUniverse";

export default function Hero() {
  const replayGlass = useRef<(() => void) | null>(null);
  const [glassReady, setGlassReady] = useState(false);
  const [glassStarted, setGlassStarted] = useState(false);
  const [fallbackComplete, setFallbackComplete] = useState(false);

  useEffect(() => {
    // Keep the page accessible if the portrait or WebGL context fails.
    const fallback = window.setTimeout(() => {
      setFallbackComplete(true);
    }, 9000);

    return () => {
      window.clearTimeout(fallback);
    };
  }, []);

  return (
    <section
      id="home"
      className="midnight-hero relative isolate min-h-[85svh] overflow-hidden bg-[#071426] sm:min-h-[100svh]"
    >
      <StartupLoader visible={!glassStarted && !fallbackComplete} />

      <GlassUniverse
        replayRef={replayGlass}
        onStarted={() => setGlassStarted(true)}
        onAssembled={() => setGlassReady(true)}
      />

      <div className="pointer-events-none absolute bottom-[calc(15%+1rem)] right-5 z-30 sm:bottom-8 sm:right-8">
        <GlassButton
          size="sm"
          color="#48B8FF"
          disabled={!glassReady}
          onClick={() => replayGlass.current?.()}
          aria-label="Shatter and reassemble the glass scene"
          icon={<Zap size={15} />}
          className="pointer-events-auto"
        >
          <span className="hidden sm:inline">Shatter</span>
        </GlassButton>
      </div>

      <div
        aria-hidden="true"
        className="starfield-bg pointer-events-none absolute inset-0 z-[1]"
      />

      {/* Vivid nebula lighting above the glass scene */}
      <div className="pointer-events-none absolute inset-0 z-[2]">
        <div
          className="absolute inset-0 mix-blend-screen"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 28% 30% at 14% 24%, rgba(255,72,104,0.17), transparent 76%), radial-gradient(ellipse 34% 28% at 25% 78%, rgba(190,54,132,0.12), transparent 78%), radial-gradient(ellipse 44% 34% at 18% 12%, rgba(43,151,255,0.3), transparent 76%), radial-gradient(ellipse 38% 34% at 24% 88%, rgba(128,73,255,0.2), transparent 78%), radial-gradient(ellipse 28% 28% at 2% 70%, rgba(0,224,203,0.16), transparent 74%)",
          }}
        />

        <div className="absolute -left-48 -top-40 size-[580px] rounded-full bg-[#315DFF]/15 blur-[150px]" />
        <div className="absolute left-[8%] top-[28%] size-[min(42vw,440px)] rounded-full bg-[#FF4768]/[0.07] blur-[140px]" />
        <div className="absolute left-[5%] top-[10%] size-[min(72vw,720px)] rounded-full border border-[#54BFFF]/10 shadow-[inset_0_0_100px_rgba(72,184,255,0.06),0_0_100px_rgba(72,184,255,0.08)]" />
        <div className="absolute left-[14%] top-[22%] size-[min(48vw,480px)] rounded-full border border-[#A58BFF]/10" />

        {/* Desktop left-side contrast */}
        <div className="absolute inset-0 hidden bg-gradient-to-r from-[#071426]/75 via-[#071426]/10 to-transparent lg:block" />

        {/* Mobile bottom contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/78 via-[#071426]/38 via-50% to-transparent lg:hidden" />

        {/* Desktop bottom atmosphere */}
        <div className="absolute inset-0 hidden bg-gradient-to-t from-[#071426]/55 via-transparent to-[#071426]/15 lg:block" />

        {/* Desktop vignette */}
        <div className="absolute inset-0 hidden bg-[radial-gradient(ellipse_at_75%_45%,transparent_30%,rgba(7,20,38,0.22)_100%)] lg:block" />
      </div>

      {/* Hero content */}
      <div
        className="
          relative z-10 mx-auto flex max-w-[1500px]
          items-start px-6
          pb-14 pt-32
          sm:px-12 sm:pt-[clamp(300px,45svh,370px)]
          sm:min-h-[100svh] lg:items-center
          lg:px-20 lg:pb-20 lg:pt-28
        "
      >
        <motion.div
          initial={{
            opacity: 0,
            x: -55,
            filter: "blur(10px)",
          }}
          animate={{
            opacity: 1,
            x: 0,
            filter: "blur(0px)",
          }}
          transition={{
            duration: 1.2,
            delay: 0.5,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative z-20 w-full max-w-[650px]"
        >
          {/* Introduction */}
          <p className="mb-3 font-mono text-[10px] tracking-[0.3em] text-[#48B8FF] [text-shadow:0_1px_12px_rgba(7,20,38,0.9)] sm:mb-4 sm:text-xs lg:mb-5">
            HELLO, I&apos;M
          </p>

          {/* Name */}
          <h1 className="font-display text-5xl font-bold leading-[0.95] tracking-[-0.065em] text-white drop-shadow-[0_4px_30px_rgba(7,20,38,0.7)] sm:text-7xl md:text-8xl xl:text-[110px]">
            MELBIN
            <br />
            <span className="text-gradient">MATHEW.</span>
          </h1>

          {/* Role */}
          <div className="mt-5 flex items-center gap-3 sm:mt-6 lg:mt-9">
            <span className="h-px w-10 bg-[#48B8FF]" />

            <span className="font-mono text-[10px] tracking-[0.18em] text-[#D0E5F7] [text-shadow:0_1px_12px_rgba(7,20,38,0.9)] sm:text-xs sm:tracking-[0.22em]">
              FULL STACK DEVELOPER
            </span>
          </div>

          {/* Description */}
          <p className="mt-4 max-w-lg text-sm leading-6 text-[#B4C8DC] [text-shadow:0_2px_24px_rgba(7,20,38,0.85)] sm:mt-6 sm:text-base sm:leading-8 lg:mt-8">
            I build meaningful digital experiences, engineer scalable products
            and turn ambitious ideas into reality through code, creativity and
            technology.
          </p>

          {/* CTA buttons */}
          <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4 lg:mt-10">
            <GlassButton
              href="#projects"
              color="#48B8FF"
              icon={<ArrowUpRight size={17} />}
            >
              Explore my universe
            </GlassButton>

            <GlassButton
              href="mailto:melbinmathew.dev@gmail.com"
              icon={<Mail size={16} />}
            >
              Get in touch
            </GlassButton>
          </div>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-7 left-1/2 z-30 hidden -translate-x-1/2 flex-col items-center gap-3 lg:flex">
        <span className="font-mono text-[9px] tracking-[0.3em] text-[#91A8C3]">
          SCROLL TO EXPLORE
        </span>

        <motion.div
          animate={{ y: [0, 7, 0] }}
          transition={{
            duration: 1.8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <ArrowDown size={17} className="text-[#48B8FF]" />
        </motion.div>
      </div>
    </section>
  );
}
