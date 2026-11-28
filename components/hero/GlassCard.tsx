
"use client";

import {
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";

import GlassShards from "./GlassShards";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export default function GlassCard({
  children,
  className = "",
  delay = 0,
}: GlassCardProps) {
  const rotateX = useSpring(useMotionValue(0), {
    stiffness: 100,
    damping: 20,
  });

  const rotateY = useSpring(useMotionValue(0), {
    stiffness: 100,
    damping: 20,
  });

  function handleMove(
    event: React.PointerEvent<HTMLDivElement>
  ) {
    if (event.pointerType === "touch") return;

    const rect = event.currentTarget.getBoundingClientRect();

    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    rotateX.set((0.5 - y) * 9);
    rotateY.set((x - 0.5) * 11);
  }

  function handleLeave() {
    rotateX.set(0);
    rotateY.set(0);
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.88, y: 35 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{
        duration: 1.2,
        delay: delay + 0.2,
        ease: [0.22, 1, 0.36, 1],
      }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 1200,
        transformStyle: "preserve-3d",
      }}
      className={`
        glass-card
        relative
        isolate
        rounded-[26px]
        border border-[#48B8FF]/25
        bg-[#142D4E]/55
        shadow-[0_30px_100px_rgba(0,0,0,0.4)]
        ${className}
      `}
    >
      {/* Actual card surface */}
      <div className="relative z-0 h-full overflow-hidden rounded-[inherit]">
        <motion.div
  initial={{ opacity: 0, filter: "blur(12px)" }}
  animate={{ opacity: 1, filter: "blur(0px)" }}
  transition={{
    delay: delay + 1.65,
    duration: 0.9,
    ease: "easeOut",
  }}
  className="h-full"
>
  {children}
</motion.div>

        <div className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] bg-gradient-to-br from-white/[0.10] via-transparent to-[#48B8FF]/[0.12]" />

        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-[#B7E5FF]/80 to-transparent" />
      </div>

      {/* Fragments travel into the card */}
      <GlassShards delay={delay} />

      <motion.div
  initial={{ opacity: 0, scale: 0.5 }}
  animate={{
    opacity: [0, 0.75, 0],
    scale: [0.5, 1.4, 1.8],
  }}
  transition={{
    delay: delay + 1.8,
    duration: 0.8,
    ease: "easeOut",
  }}
  className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] bg-[#48B8FF]/20 blur-2xl"
/>

      {/* Outer ambient glow */}
      <div className="pointer-events-none absolute -bottom-16 -right-16 -z-10 size-48 rounded-full bg-[#48B8FF]/15 blur-[80px]" />
    </motion.div>
  );
}
