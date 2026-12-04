"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

export default function ScrollUniverseBackground() {
  const { scrollYProgress } = useScroll();
  const reduceMotion = useReducedMotion();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 50,
    damping: 24,
    mass: 0.6,
    restDelta: 0.001,
  });
  const scale = useTransform(smoothProgress, [0, 1], [1, 1.55]);
  const y = useTransform(smoothProgress, [0, 1], ["0%", "-9%"]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#071426]"
    >
      <motion.div
        className="absolute inset-0 bg-cover sm:bg-contain bg-center"
        style={{
          backgroundImage: "url('/images/universe-9.jpg')",
          scale: reduceMotion ? 1 : scale,
          y: reduceMotion ? "0%" : y,
          willChange: "transform",
        }}
      />
    </div>
  );
}
