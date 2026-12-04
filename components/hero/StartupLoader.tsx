"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { useEffect, useState } from "react";

export default function StartupLoader({ visible }: { visible: boolean }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: "easeOut" } }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#061326]/95 px-6 backdrop-blur-xl"
          role="status"
          aria-live="polite"
          aria-label="Loading the digital universe"
        >
          <div className="flex flex-col items-center text-center">
            <div className="relative flex size-[88px] items-center justify-center">
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border border-[#79D0FF]/15 border-t-[#B7E5FF]/90 border-r-[#48B8FF]/60 shadow-[0_0_28px_rgba(72,184,255,0.16)]"
                animate={{ rotate: 360 }}
                transition={{ duration: 2.4, ease: "linear", repeat: Infinity }}
              />
              <span className="flex size-14 items-center justify-center rounded-2xl border border-[#A9DFFF]/35 bg-[linear-gradient(145deg,rgba(183,229,255,0.24),rgba(72,184,255,0.08)_54%,rgba(7,20,38,0.65))] text-[#D9F2FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_0_30px_rgba(72,184,255,0.16)]">
                <Image
                  src="/images/logo.png"
                  alt=""
                  width={52}
                  height={52}
                  className="size-full object-contain"
                  fetchPriority="high"
                />
              </span>
              <span className="absolute -right-1 -top-1 size-2 rounded-full bg-[#A6E5FF] shadow-[0_0_12px_3px_rgba(72,184,255,0.6)]" />
            </div>

            <p className="mt-6 font-display text-sm font-bold tracking-[0.28em] text-white">
              MM<span className="text-[#48B8FF]">.</span>
            </p>
            <p className="mt-2 font-mono text-[9px] tracking-[0.28em] text-[#91A8C3]">
              DIGITAL UNIVERSE
            </p>

            <div className="mt-8 flex items-center gap-2 text-[11px] text-[#B4C8DC]">
              <span className="size-1.5 animate-pulse rounded-full bg-[#79D0FF] shadow-[0_0_10px_rgba(72,184,255,0.8)]" />
              Preparing your universe
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
