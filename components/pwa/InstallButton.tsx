"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Download, Share, SquarePlus, X } from "lucide-react";

import {
  getInstallKind,
  getServerInstallKind,
  promptInstall,
  subscribeInstallKind,
} from "./installPrompt";

const ease = [0.22, 1, 0.36, 1] as const;

/*
 * "Install" in the dock. Only rendered where installing is possible: one
 * tap on Chrome / Edge / Android, a short guide on iPhone and iPad. Hidden
 * once installed or when already running as the app.
 */
export default function InstallButton() {
  const kind = useSyncExternalStore(subscribeInstallKind, getInstallKind, getServerInstallKind);
  const [guideOpen, setGuideOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  if (!kind) return null;

  const onClick = () => {
    if (kind === "prompt") void promptInstall();
    else setGuideOpen((open) => !open);
  };

  return (
    <>
      <span aria-hidden="true" className="mx-0.5 h-7 w-px shrink-0 bg-white/15 sm:mx-1" />
      <motion.button
        ref={buttonRef}
        layout
        type="button"
        onClick={onClick}
        aria-haspopup={kind === "ios" ? "dialog" : undefined}
        aria-expanded={kind === "ios" ? guideOpen : undefined}
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease }}
        className="flex min-h-12 min-w-[3.25rem] flex-col items-center justify-center gap-1 rounded-xl bg-[#48B8FF]/[0.12] px-2 py-2 text-[10px] font-medium tracking-wide text-white transition-colors duration-300 hover:bg-[#48B8FF]/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#79D0FF] sm:flex-row sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm"
      >
        <Download size={16} className="shrink-0 text-[#8BD8FF]" />
        Install
      </motion.button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {guideOpen && (
              <IosGuide
                onClose={() => {
                  setGuideOpen(false);
                  buttonRef.current?.focus();
                }}
              />
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}

function IosGuide({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const steps = [
    {
      icon: <Share size={16} />,
      text: (
        <>
          Tap <strong className="font-semibold text-white">Share</strong> in
          Safari&apos;s toolbar
        </>
      ),
    },
    {
      icon: <SquarePlus size={16} />,
      text: (
        <>
          Choose{" "}
          <strong className="font-semibold text-white">Add to Home Screen</strong>
        </>
      ),
    },
    {
      icon: <Download size={16} />,
      text: (
        <>
          Tap <strong className="font-semibold text-white">Add</strong>. The
          universe is on your Home Screen
        </>
      ),
    },
  ];

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-end justify-center px-4 pb-[calc(max(1rem,env(safe-area-inset-bottom))+5.5rem)]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <button
        type="button"
        aria-label="Close install guide"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-[#030b16]/50"
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="install-guide-title"
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.98 }}
        transition={{ duration: 0.3, ease }}
        className="relative w-full max-w-sm rounded-3xl border border-[#96D7FF]/20 bg-[linear-gradient(160deg,rgba(28,62,92,0.95),rgba(7,20,38,0.97))] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.55)] backdrop-blur-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[9px] tracking-[0.24em] text-[#79D0FF]">
              INSTALL THE APP
            </p>
            <h2
              id="install-guide-title"
              className="mt-1.5 font-display text-xl font-semibold tracking-[-0.03em] text-white"
            >
              Add it to your Home Screen
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close install guide"
            className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#79D0FF]"
          >
            <X size={15} />
          </button>
        </div>

        <ol className="mt-4 space-y-2.5">
          {steps.map((step, index) => (
            <li key={index} className="flex items-center gap-3 text-sm text-[#C9DBEC]">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-xl border border-[#96D7FF]/25 bg-[#48B8FF]/10 text-[#8BD8FF]">
                {step.icon}
              </span>
              <span>{step.text}</span>
            </li>
          ))}
        </ol>
      </motion.div>
    </motion.div>
  );
}
