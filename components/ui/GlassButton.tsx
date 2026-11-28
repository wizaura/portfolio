
"use client";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  useRef,
  useId,
  type CSSProperties,
  type MouseEventHandler,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

/* --------------------------------------------------
   TYPES
-------------------------------------------------- */

const SIZES = {
  sm: "px-5 py-2.5 text-xs",
  md: "px-7 py-4 text-sm",
  lg: "px-9 py-5 text-base",
} as const;

interface GlassButtonProps {
  children: ReactNode;
  color?: string;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  icon?: ReactNode;
  size?: keyof typeof SIZES;
  radius?: number | string;
  className?: string;
  "aria-label"?: string;
}

interface GlassPanelProps {
  children?: ReactNode;
  color?: string;
  radius?: number | string;
  interactive?: boolean;
  className?: string;
  contentClassName?: string;
}

/* --------------------------------------------------
   POINTER TRACKING
-------------------------------------------------- */

function useGlassSurface<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  const onPointerMove = (event: ReactPointerEvent<T>) => {
    const element = ref.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    element.style.setProperty("--mx", `${x}px`);
    element.style.setProperty("--my", `${y}px`);
  };

  const onPointerLeave = () => {
    const element = ref.current;
    if (!element) return;

    element.style.setProperty("--mx", "50%");
    element.style.setProperty("--my", "15%");
  };

  return {
    ref,
    onPointerMove,
    onPointerLeave,
  };
}

/* --------------------------------------------------
   GLASS STYLE
-------------------------------------------------- */

function glassStyle(
  color: string,
  radius: number | string
): CSSProperties {
  return {
    "--glass": color,
    "--mx": "50%",
    "--my": "15%",

    borderRadius: radius,

    background: `
      linear-gradient(
        145deg,
        rgba(255,255,255,0.17) 0%,
        rgba(255,255,255,0.065) 30%,
        rgba(16,54,91,0.48) 100%
      ),
      rgba(7,20,38,0.76)
    `,

    border: "1px solid rgba(190,225,255,0.32)",

    boxShadow: `
      inset 0 1px 0 rgba(255,255,255,0.58),
      inset 0 -1px 0 rgba(120,190,255,0.22),
      inset 1px 0 0 rgba(255,255,255,0.14),
      0 8px 30px rgba(0,8,24,0.38),
      0 0 28px color-mix(in srgb, ${color} 12%, transparent)
    `,
  } as CSSProperties;
}

/* --------------------------------------------------
   POLISHED GLASS SURFACE
-------------------------------------------------- */

function GlassSurface({
  id,
  reducedMotion = false,
}: {
  id: string;
  reducedMotion?: boolean | null;
}) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
    >
      {/* Glass body */}
      <span
        className="absolute inset-0"
        style={{
          background: `
            linear-gradient(
              135deg,
              rgba(255,255,255,0.12),
              transparent 32%,
              rgba(72,184,255,0.045) 72%,
              rgba(255,255,255,0.07)
            )
          `,
        }}
      />

      {/* Pointer reflection */}
      <span
        className="absolute inset-0 opacity-70 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(260px circle at var(--mx) var(--my), rgba(210,240,255,0.2), transparent 72%)",
        }}
      />

      {/* Top reflection */}
      <span
        className="absolute inset-x-0 top-0 h-[45%]"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.13), rgba(255,255,255,0.025) 45%, transparent)",
        }}
      />

      {/* Moving light reflection */}
      <motion.span
        initial={false}
        animate={reducedMotion ? { x: "0%" } : { x: "160%" }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : {
                duration: 6,
                repeat: Infinity,
                repeatDelay: 5,
                ease: "easeInOut",
              }
        }
        className="absolute -inset-y-[50%] left-0 w-[30%] -skew-x-[20deg] bg-gradient-to-r from-transparent via-white/[0.10] to-transparent"
      />

      {/* Blue edge illumination */}
      <span
        className="absolute inset-0 opacity-60"
        style={{
          background:
            "linear-gradient(115deg, rgba(72,184,255,0.12), transparent 35%, transparent 70%, rgba(72,184,255,0.10))",
        }}
      />

      {/* Fine inner edge */}
      <span className="absolute inset-[1px] rounded-[inherit] border border-white/[0.09]" />

      {/* Subtle organic edge highlight */}
      <svg
        className="absolute inset-0 size-full"
        viewBox="0 0 300 100"
        preserveAspectRatio="none"
      >
        <defs>
          <filter
            id={id}
            x="-5%"
            y="-10%"
            width="110%"
            height="120%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.018 0.045"
              numOctaves="2"
              seed="8"
              result="noise"
            />

            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="1.2"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>

        <rect
          x="1"
          y="1"
          width="298"
          height="98"
          rx="8"
          ry="8"
          fill="none"
          stroke="rgba(220,242,255,0.28)"
          strokeWidth="0.7"
          filter={`url(#${id})`}
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Bottom blue reflection */}
      <span
        className="absolute inset-x-0 bottom-0 h-[35%]"
        style={{
          background:
            "linear-gradient(0deg, rgba(32,140,255,0.11), transparent)",
        }}
      />
    </span>
  );
}

/* --------------------------------------------------
   COMMON CLASSES
-------------------------------------------------- */

const SURFACE_CLASS = [
  "group isolate relative overflow-hidden",
  "border backdrop-blur-2xl backdrop-saturate-150",
  "transition-all duration-300",
  "hover:border-white/50",
  "focus-visible:outline-none",
  "focus-visible:ring-2 focus-visible:ring-[#48B8FF]/70",
  "focus-visible:ring-offset-2 focus-visible:ring-offset-[#071426]",
].join(" ");

/* --------------------------------------------------
   GLASS BUTTON
-------------------------------------------------- */

export default function GlassButton({
  children,
  color = "#48B8FF",
  href,
  target,
  rel,
  onClick,
  type = "button",
  disabled = false,
  icon,
  size = "md",
  radius = 10,
  className = "",
  "aria-label": ariaLabel,
}: GlassButtonProps) {
  const reduce = useReducedMotion();
  const glass = useGlassSurface<HTMLElement>();
  const uid = useId().replace(/:/g, "");

  const handleClick: MouseEventHandler<HTMLElement> = (event) => {
    if (disabled) {
      event.preventDefault();
      return;
    }

    onClick?.(event);
  };

  const content = (
    <>
      <GlassSurface
        id={`glass-${uid}`}
        reducedMotion={reduce}
      />

      <span className="relative z-10 inline-flex items-center gap-3 font-semibold text-white [text-shadow:0_2px_8px_rgba(0,8,24,0.9)]">
        {children}

        {icon && (
          <span className="transition-transform duration-300 group-hover:translate-x-1">
            {icon}
          </span>
        )}
      </span>
    </>
  );

  const sharedClassName = [
    SURFACE_CLASS,
    "inline-flex cursor-pointer select-none",
    "items-center justify-center gap-3",
    "font-semibold text-white",
    "disabled:pointer-events-none disabled:opacity-50",
    SIZES[size],
    className,
  ].join(" ");

  if (href) {
    return (
      <motion.a
        ref={glass.ref as never}
        href={disabled ? undefined : href}
        target={target}
        rel={target === "_blank" ? rel ?? "noreferrer" : rel}
        onClick={handleClick}
        onPointerMove={glass.onPointerMove as never}
        onPointerLeave={glass.onPointerLeave}
        aria-label={ariaLabel}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={reduce || disabled ? undefined : { y: -2 }}
        whileTap={reduce || disabled ? undefined : { scale: 0.98 }}
        style={glassStyle(color, radius)}
        className={sharedClassName}
      >
        {content}
      </motion.a>
    );
  }

  return (
    <motion.button
      ref={glass.ref as never}
      type={type}
      disabled={disabled}
      onClick={handleClick}
      onPointerMove={glass.onPointerMove as never}
      onPointerLeave={glass.onPointerLeave}
      aria-label={ariaLabel}
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={reduce || disabled ? undefined : { y: -2 }}
      whileTap={reduce || disabled ? undefined : { scale: 0.98 }}
      style={glassStyle(color, radius)}
      className={sharedClassName}
    >
      {content}
    </motion.button>
  );
}

/* --------------------------------------------------
   GLASS PANEL
-------------------------------------------------- */

export function GlassPanel({
  children,
  color = "#48B8FF",
  radius = 14,
  interactive = true,
  className = "",
  contentClassName = "",
}: GlassPanelProps) {
  const reduce = useReducedMotion();
  const glass = useGlassSurface<HTMLDivElement>();
  const uid = useId().replace(/:/g, "");

  return (
    <motion.div
      ref={glass.ref}
      onPointerMove={glass.onPointerMove}
      onPointerLeave={glass.onPointerLeave}
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={
        reduce || !interactive ? undefined : { y: -2 }
      }
      style={glassStyle(color, radius)}
      className={[
        SURFACE_CLASS,
        "block",
        className,
      ].join(" ")}
    >
      <GlassSurface
        id={`glass-panel-${uid}`}
        reducedMotion={reduce}
      />

      {/* Content layout is independent of the glass surface */}
      <div
        className={[
          "relative z-10 min-w-0",
          contentClassName,
        ].join(" ")}
      >
        {children}
      </div>
    </motion.div>
  );
}
