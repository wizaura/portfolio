"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Mail, Zap } from "lucide-react";
import dynamic from "next/dynamic";

import GlassButton from "@/components/ui/GlassButton";
import StartupLoader from "@/components/hero/StartupLoader";

// three.js is the heaviest code on the page. Loading the scene separately
// lets the headline, buttons and dock become interactive without waiting
// for it; the startup loader covers the gap as before.
const GlassUniverse = dynamic(() => import("@/components/hero/GlassUniverse"), {
  ssr: false,
});

// The loader only belongs to the first visit; coming back to the hero
// just replays the glass assembling.
let loaderShown = false;

interface HeroSlideProps {
  onNavigate: (id: "projects" | "contact") => void;
}

export default function HeroSlide({ onNavigate }: HeroSlideProps) {
  const replayGlass = useRef<(() => void) | null>(null);
  const [glassReady, setGlassReady] = useState(false);
  const [glassStarted, setGlassStarted] = useState(loaderShown);
  const [fallbackComplete, setFallbackComplete] = useState(false);

  useEffect(() => {
    // Keep the page usable if the portrait or WebGL context fails.
    const fallback = window.setTimeout(() => setFallbackComplete(true), 9000);
    return () => window.clearTimeout(fallback);
  }, []);

  return (
    <div className="midnight-hero absolute inset-0 isolate overflow-hidden bg-[#1c6dde]">
      <StartupLoader visible={!glassStarted && !fallbackComplete} />

      {/* Full-size glass universe */}
      <GlassUniverse
        replayRef={replayGlass}
        showSkillIcons
        tint="green"
        onStarted={() => {
          loaderShown = true;
          setGlassStarted(true);
        }}
        onAssembled={() => setGlassReady(true)}
      />

      <div
        aria-hidden="true"
        className="starfield-bg pointer-events-none absolute inset-0 z-[1]"
      />

      {/* Lighting and contrast over the glass scene */}
      <div className="pointer-events-none absolute inset-0 z-[2]">
        <div
          className="absolute inset-0 mix-blend-screen"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 28% 30% at 14% 24%, rgba(255,72,104,0.17), transparent 76%), radial-gradient(ellipse 34% 28% at 25% 78%, rgba(190,54,132,0.12), transparent 78%), radial-gradient(ellipse 44% 34% at 18% 12%, rgba(43,151,255,0.3), transparent 76%), radial-gradient(ellipse 38% 34% at 24% 88%, rgba(128,73,255,0.2), transparent 78%), radial-gradient(ellipse 28% 28% at 2% 70%, rgba(0,224,203,0.16), transparent 74%)",
          }}
        />
        <div className="absolute -left-48 -top-40 size-[580px] rounded-full bg-[#315DFF]/15 blur-[150px]" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-[#071426]/75 via-[#071426]/10 to-transparent lg:block" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/85 via-[#071426]/40 via-45% to-transparent lg:hidden" />
        <div className="absolute inset-0 hidden bg-gradient-to-t from-[#071426]/55 via-transparent to-[#071426]/15 lg:block" />
      </div>

      {/* Top-left on phones, where the logo takes the top-right corner */}
      <div className="pointer-events-none absolute left-5 top-5 z-30 sm:left-auto sm:right-8 sm:top-8">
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

      {/* Hero content: bottom on phones, centre-left on laptops */}
      <div className="relative z-10 mx-auto flex h-full max-w-[1500px] items-end px-6 pb-32 sm:px-12 lg:items-center lg:px-20 lg:pb-24">
        <motion.div
          initial={{ opacity: 0, x: -55, filter: "blur(10px)" }}
          animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.2, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-20 w-full max-w-[650px]"
        >
          <p className="mb-3 font-mono text-[10px] tracking-[0.3em] text-[#48B8FF] [text-shadow:0_1px_12px_rgba(7,20,38,0.9)] sm:mb-4 sm:text-xs lg:mb-5">
            HELLO, I&apos;M
          </p>

          <h1 className="font-display text-5xl font-bold leading-[0.95] tracking-[-0.065em] text-white drop-shadow-[0_4px_30px_rgba(7,20,38,0.7)] sm:text-7xl md:text-8xl xl:text-[110px]">
            MELBIN
            <br />
            <span className="text-gradient">MATHEW.</span>
          </h1>

          <div className="mt-5 flex items-center gap-3 sm:mt-6 lg:mt-9">
            <span className="h-px w-10 bg-[#48B8FF]" />
            <span className="font-mono text-[10px] tracking-[0.18em] text-[#D0E5F7] [text-shadow:0_1px_12px_rgba(7,20,38,0.9)] sm:text-xs sm:tracking-[0.22em]">
              FULL STACK DEVELOPER
            </span>
          </div>

          <p className="mt-4 max-w-lg text-sm leading-6 text-[#B4C8DC] [text-shadow:0_2px_24px_rgba(7,20,38,0.85)] sm:mt-6 sm:text-base sm:leading-8 lg:mt-8">
            I build meaningful digital experiences, engineer scalable products
            and turn ambitious ideas into reality through code, creativity and
            technology.
          </p>

          <div className="mt-6 hidden flex-wrap items-center gap-3 sm:mt-8 sm:flex sm:gap-4 lg:mt-10">
            <GlassButton
              color="#48B8FF"
              icon={<ArrowUpRight size={17} />}
              onClick={() => onNavigate("projects")}
            >
              Explore my universe
            </GlassButton>
            <GlassButton
              icon={<Mail size={16} />}
              onClick={() => onNavigate("contact")}
            >
              Get in touch
            </GlassButton>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
