"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  Cpu,
  FolderOpen,
  Home,
  Mail,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";

import InstallButton from "@/components/pwa/InstallButton";
import { GlassPanel } from "@/components/ui/GlassButton";
import HeroSlide from "./HeroSlide";

/*
 * Only the hero ships with the first load. Each other slide (with its own
 * WebGL scene) is a separate chunk, fetched while the browser is idle after
 * the page is up, so switching still feels instant.
 */
const slideLoaders = {
  about: () => import("./AboutSlide"),
  projects: () => import("./ProjectsSlide"),
  expertise: () => import("./ExpertiseSlide"),
  contact: () => import("./ContactSlide"),
};
const AboutSlide = dynamic(slideLoaders.about);
const ProjectsSlide = dynamic(slideLoaders.projects);
const ExpertiseSlide = dynamic(slideLoaders.expertise);
const ContactSlide = dynamic(slideLoaders.contact);

type SlideId = "home" | "about" | "projects" | "expertise" | "contact";

interface Slide {
  id: SlideId;
  label: string;
  icon: LucideIcon;
  /** Backdrop image for the slide; the hero uses the live glass scene. */
  background?: string;
  /** Extra shading for images that are bright where the text sits. */
  shade?: string;
}

const slides: Slide[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "about", label: "About", icon: UserRound, background: "/images/universe-4.jpg",
    // The black hole's bright ring crosses the text on the left.
    shade: "bg-gradient-to-r from-[#071426]/80 via-[#071426]/45 via-45% to-transparent" },
  { id: "projects", label: "Projects", icon: FolderOpen, background: "/images/universe-3.jpg",
    // The glowing horizon runs right behind the cards.
    shade: "bg-[#071426]/25" },
  { id: "expertise", label: "Expertise", icon: Cpu, background: "/images/universe-5.jpg" },
  { id: "contact", label: "Contact", icon: Mail, background: "/images/universe-8.jpg" },
];

const ease = [0.22, 1, 0.36, 1] as const;

/** Moves one slide forward or back, stopping at the first and last. */
function stepFrom(current: SlideId, direction: 1 | -1): SlideId {
  const index = slides.findIndex((slide) => slide.id === current);
  const next = Math.min(slides.length - 1, Math.max(0, index + direction));
  return slides[next].id;
}

/**
 * True when something under the pointer can still scroll that way, so a
 * tall slide on a short screen scrolls itself before the universe moves on.
 */
function canScrollInside(target: EventTarget | null, direction: 1 | -1): boolean {
  let element = target instanceof Element ? target : null;
  while (element && element !== document.body) {
    const { overflowY } = getComputedStyle(element);
    if (
      (overflowY === "auto" || overflowY === "scroll") &&
      element.scrollHeight > element.clientHeight + 1
    ) {
      if (direction > 0 && element.scrollTop + element.clientHeight < element.scrollHeight - 1) return true;
      if (direction < 0 && element.scrollTop > 1) return true;
    }
    element = element.parentElement;
  }
  return false;
}

/** Scroll navigation pauses while a dialog (the project modal) is open. */
const dialogOpen = () => document.querySelector('[role="dialog"]') !== null;

/** Content for each slide. Long content scrolls inside the slide, never the page. */
function SlideContent({
  id,
  onNavigate,
}: {
  id: SlideId;
  onNavigate: (id: SlideId) => void;
}): ReactNode {
  switch (id) {
    case "home":
      return <HeroSlide onNavigate={onNavigate} />;
    case "about":
      // Sized to fit one screen, with room for the dock built in.
      return (
        <div className="absolute inset-0">
          <AboutSlide onNavigate={onNavigate} />
        </div>
      );
    case "expertise":
      // Fits one screen; scrolls inside the slide only on very short screens.
      return (
        <div className="absolute inset-0 overflow-y-auto overscroll-contain [scrollbar-width:none]">
          <ExpertiseSlide onNavigate={onNavigate} />
        </div>
      );
    case "contact":
      return (
        <div className="absolute inset-0 overflow-y-auto overscroll-contain [scrollbar-width:none]">
          <ContactSlide />
        </div>
      );
    case "projects":
      return (
        <div className="absolute inset-0 overflow-y-auto overscroll-contain [scrollbar-width:none]">
          <ProjectsSlide onNavigate={onNavigate} />
        </div>
      );
  }
}

export default function GlassUniverseShell() {
  const [active, setActive] = useState<SlideId>("home");
  const reduce = useReducedMotion();

  const go = useCallback((id: SlideId) => setActive(id), []);

  // Once the page is up and the browser is idle, fetch the other slides'
  // code and background images so the first switch doesn't wait on them.
  useEffect(() => {
    const prefetch = () => {
      Object.values(slideLoaders).forEach((load) => void load());
      slides.forEach(({ background }) => {
        if (background) new window.Image().src = background;
      });
    };
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(prefetch, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(prefetch, 2500);
    return () => clearTimeout(id);
  }, []);

  // Keyboard: left/right step through the slides (wrapping, as before);
  // up/down and Page Up/Down move like scrolling. Ignored while typing.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      if (dialogOpen()) return;

      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        setActive((current) => {
          const index = slides.findIndex((slide) => slide.id === current);
          const step = event.key === "ArrowRight" ? 1 : -1;
          return slides[(index + step + slides.length) % slides.length].id;
        });
        return;
      }

      const down = event.key === "ArrowDown" || event.key === "PageDown";
      const up = event.key === "ArrowUp" || event.key === "PageUp";
      if (!down && !up) return;
      const direction = down ? 1 : -1;
      if (canScrollInside(target, direction)) return;
      event.preventDefault();
      setActive((current) => stepFrom(current, direction));
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Mouse wheel and trackpad: one gesture moves one slide. A trackpad keeps
  // sending events for a second or more after a flick, so after a move the
  // rest of that gesture is ignored until the events pause. Times come from
  // event.timeStamp (when the input happened), so the brief freeze while a
  // new slide's glass scene starts can't look like a pause.
  useEffect(() => {
    let total = 0;
    let lastEvent = 0;
    let lastMove = 0;
    let waitForPause = false;

    const onWheel = (event: WheelEvent) => {
      const now = event.timeStamp;
      const gap = now - lastEvent;
      lastEvent = now;

      if (event.ctrlKey || dialogOpen()) return; // ctrl + wheel is zoom
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

      const direction = event.deltaY > 0 ? 1 : -1;
      if (canScrollInside(event.target, direction)) {
        total = 0;
        return;
      }

      if (waitForPause) {
        if (gap < 250) return;
        waitForPause = false;
      }
      if (now - lastMove < 700) return;
      if (gap > 250) total = 0; // a new gesture

      // Line-based wheels report lines, not pixels.
      total += event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
      if (Math.abs(total) < 40) return;

      total = 0;
      lastMove = now;
      waitForPause = true;
      setActive((current) => stepFrom(current, direction));
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    return () => window.removeEventListener("wheel", onWheel);
  }, []);

  // Touch: a vertical swipe moves one slide (swipe up = next).
  useEffect(() => {
    let start: { x: number; y: number; time: number; canUp: boolean; canDown: boolean } | null = null;

    const onStart = (event: TouchEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (event.touches.length !== 1 || target?.closest("input, textarea, select") || dialogOpen()) {
        start = null;
        return;
      }
      const touch = event.touches[0];
      // Remember whether the content under the finger could scroll, as it
      // was when the swipe began.
      start = {
        x: touch.clientX,
        y: touch.clientY,
        time: performance.now(),
        canUp: canScrollInside(target, -1),
        canDown: canScrollInside(target, 1),
      };
    };

    const onEnd = (event: TouchEvent) => {
      if (!start) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - start.x;
      const dy = start.y - touch.clientY; // positive = swiped up
      const quick = performance.now() - start.time < 700;
      const vertical = Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx) * 1.5;
      const direction = dy > 0 ? 1 : -1;
      const blocked = direction > 0 ? start.canDown : start.canUp;
      start = null;
      if (quick && vertical && !blocked) setActive((current) => stepFrom(current, direction));
    };

    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchend", onEnd);
    };
  }, []);

  const activeSlide = slides.find((slide) => slide.id === active)!;

  return (
    <div className="fixed inset-0 h-[100dvh] w-full overflow-hidden bg-[#071426] text-[#F0F6FF]">
      {/* Backdrop: cross-fades and drifts in as the slide changes */}
      <AnimatePresence initial={false}>
        {activeSlide.background && (
          <motion.div
            key={activeSlide.id}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
            initial={{ opacity: 0, scale: reduce ? 1 : 1.12 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
            transition={{ duration: 1.1, ease }}
          >
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url('${activeSlide.background}')` }}
            />
            {/* Keeps text readable over bright parts of the image */}
            <div className="absolute inset-0 bg-[#071426]/35" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/80 via-transparent to-[#071426]/30" />
            {activeSlide.shade && (
              <div className={`absolute inset-0 ${activeSlide.shade}`} />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide content: the old slide leaves before the new one arrives, so
          only one glass scene holds a WebGL context at a time */}
      <AnimatePresence mode="wait">
        <motion.main
          key={active}
          className="absolute inset-0 z-10"
          initial={{ opacity: 0, y: reduce ? 0 : 24, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: reduce ? 0 : -16, filter: "blur(8px)" }}
          transition={{ duration: 0.45, ease }}
        >
          <SlideContent id={active} onNavigate={go} />
        </motion.main>
      </AnimatePresence>

      {/* Logo: top-right on every section. On the hero it moves to the
          bottom-right, except on phones, where the dock fills the bottom. */}
      <motion.button
        layout
        type="button"
        onClick={() => go("home")}
        aria-label="Melbin Mathew, go to home"
        transition={{ duration: 0.6, ease }}
        className={`fixed right-4 z-50 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#79D0FF] sm:right-6 ${
          active === "home"
            ? "top-4 sm:bottom-[max(1.25rem,env(safe-area-inset-bottom))] sm:top-auto"
            : "top-4 sm:top-6"
        }`}
      >
        <GlassPanel
          color="#48B8FF"
          radius={12}
          interactive={false}
          className="flex size-11 items-center justify-center sm:size-12"
          contentClassName="flex size-full items-center justify-center"
        >
          <Image
            src="/images/logo.png"
            alt=""
            width={40}
            height={40}
            className="size-full object-contain px-1"
            priority
          />
        </GlassPanel>
      </motion.button>

      {/* Where you are (laptops): one dot per section, which also hints
          that scrolling moves between them */}
      <div className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-3 lg:flex">
        {slides.map((slide) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => go(slide.id)}
            aria-label={`Go to ${slide.label}`}
            aria-current={slide.id === active ? "true" : undefined}
            className="group flex size-4 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#79D0FF]"
          >
            <span
              className={`block rounded-full transition-all duration-500 ${
                slide.id === active
                  ? "h-5 w-1.5 bg-[#8BD8FF] shadow-[0_0_10px_rgba(139,216,255,0.7)]"
                  : "size-1.5 bg-white/35 group-hover:bg-white/70"
              }`}
            />
          </button>
        ))}
      </div>

      {/* Stationary dock: every slide except the current one */}
      <nav
        aria-label="Sections"
        className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 flex justify-center px-3"
      >
        <GlassPanel
          color="#48B8FF"
          radius={18}
          interactive={false}
          className="pointer-events-auto px-1.5 py-1.5 sm:px-2 sm:py-2"
          contentClassName="flex items-center gap-0.5 sm:gap-1"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {slides
              .filter((slide) => slide.id !== active)
              .map((slide) => {
                const Icon = slide.icon;
                return (
                  <motion.button
                    layout
                    key={slide.id}
                    type="button"
                    onClick={() => go(slide.id)}
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.35, ease }}
                    className="flex min-h-12 min-w-[4.25rem] flex-col items-center justify-center gap-1 rounded-xl px-2.5 py-2 text-[10px] font-medium tracking-wide text-[#D0E5F7] transition-colors duration-300 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#79D0FF] sm:flex-row sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm"
                  >
                    <Icon size={16} className="shrink-0 text-[#8AD5FF]" />
                    {slide.label}
                  </motion.button>
                );
              })}
          </AnimatePresence>
          <InstallButton />
        </GlassPanel>
      </nav>
    </div>
  );
}
