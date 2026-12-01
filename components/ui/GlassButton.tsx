"use client";

import { motion, useReducedMotion } from "motion/react";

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
  contentClassName?: string;
  "aria-label"?: string;
  "aria-pressed"?: boolean;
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
   Writes CSS variables only, so nothing re-renders.
   --mx / --my : pointer position in px (lights the rim and glint)
   --px / --py : pointer position 0..1 (shifts the reflections)
-------------------------------------------------- */

const IDLE = { mx: "50%", my: "-30%", px: "0.5", py: "0.5" };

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
    element.style.setProperty("--px", (x / rect.width).toFixed(3));
    element.style.setProperty("--py", (y / rect.height).toFixed(3));
  };

  const onPointerLeave = () => {
    const element = ref.current;
    if (!element) return;

    element.style.setProperty("--mx", IDLE.mx);
    element.style.setProperty("--my", IDLE.my);
    element.style.setProperty("--px", IDLE.px);
    element.style.setProperty("--py", IDLE.py);
  };

  return { ref, onPointerMove, onPointerLeave };
}

/* --------------------------------------------------
   GLASS BODY
   Almost fully transparent. No blur: the page behind stays sharp,
   only slightly lifted in brightness and saturation, like looking
   through thick clear glass. Depth comes from the light on the edges.
-------------------------------------------------- */

const BACKDROP = "saturate(1.35) brightness(1.08) contrast(1.04)";

function glassStyle(color: string, radius: number | string): CSSProperties {
  return {
    "--glass": color,
    "--mx": IDLE.mx,
    "--my": IDLE.my,
    "--px": IDLE.px,
    "--py": IDLE.py,

    borderRadius: radius,

    background: `linear-gradient(155deg,
      rgba(255,255,255,0.07),
      rgba(255,255,255,0.01) 42%,
      color-mix(in srgb, ${color} 7%, transparent))`,

    backdropFilter: BACKDROP,
    WebkitBackdropFilter: BACKDROP,

    boxShadow: `
      inset 2px 2px 1px -1px rgba(130,225,255,0.28),
      inset -2px -2px 1px -1px rgba(255,170,205,0.18),
      0 1px 1px rgba(0,8,24,0.3),
      0 10px 24px -6px rgba(0,8,24,0.5),
      0 16px 24px -12px color-mix(in srgb, ${color} 55%, transparent)
    `,
  } as CSSProperties;
}

/* --------------------------------------------------
   REFLECTIONS
   Layered from the inside out, the way light behaves in real glass.
-------------------------------------------------- */

function GlassSurface({
  reducedMotion = false,
}: {
  reducedMotion?: boolean | null;
}) {
  // Stagger the idle glint so several buttons never flash in sync.
  const uid = useId();
  const delay =
    (Array.from(uid).reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 40) / 10;

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
    >
      {/* 1. Volume: the glass darkens slightly toward its thick edges */}
      <span
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 42%, transparent 52%, rgba(0,14,34,0.24) 100%)",
        }}
      />

      {/* 2. Caustic: light bent through the glass pools at the bottom,
             tinted by the glass color */}
      <span
        className="absolute inset-x-[6%] bottom-0 h-[42%] opacity-60"
        style={{
          background:
            "radial-gradient(ellipse at 50% 110%, color-mix(in srgb, var(--glass) 70%, white) 0%, transparent 68%)",
        }}
      />
      <span
        className="absolute inset-x-[9%] bottom-[1.5px] h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(255,255,255,0.6) 30%, rgba(255,255,255,0.6) 70%, transparent)",
        }}
      />

      {/* 3. Sky reflection: a curved, bright cap on the upper half.
             It slides a little with the pointer. */}
      <span
        className="absolute inset-x-[1.5px] top-[1.5px] h-[48%] rounded-[inherit]"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.46) 0%, rgba(255,255,255,0.18) 55%, rgba(255,255,255,0.03) 100%)",
          clipPath: "ellipse(78% 100% at 50% 0%)",
          transform: "translateX(calc((var(--px) - 0.5) * 6px))",
        }}
      />

      {/* 4. Window reflections: crisp bands, like light bars mirrored in
             the surface. They shift against the pointer for parallax. */}
      <span
        className="absolute inset-y-0 -inset-x-[6%] opacity-90"
        style={{
          background: `linear-gradient(104deg,
            transparent 0 16%,
            rgba(255,255,255,0.38) 16% 19.5%,
            transparent 19.5% 22%,
            rgba(255,255,255,0.16) 22% 23%,
            transparent 23% 62%,
            rgba(255,255,255,0.12) 62% 63.5%,
            rgba(255,255,255,0.26) 63.5% 65%,
            transparent 65%)`,
          transform: "translateX(calc((var(--px) - 0.5) * -26px))",
        }}
      />

      {/* 5. Point-light reflections: small, bright and sharp */}
      <span
        className="absolute left-[9%] top-[14%] h-[14%] w-[22%] -rotate-[8deg]"
        style={{
          background:
            "radial-gradient(ellipse, rgba(255,255,255,0.95), rgba(255,255,255,0) 70%)",
        }}
      />
      <span
        className="absolute bottom-[16%] right-[10%] h-[10%] w-[14%] rotate-[8deg]"
        style={{
          background:
            "radial-gradient(ellipse, rgba(255,255,255,0.4), rgba(255,255,255,0) 70%)",
        }}
      />

      {/* 6. Glint that follows the pointer */}
      <span
        className="absolute inset-0 opacity-60 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(120px circle at var(--mx) var(--my), rgba(235,248,255,0.22), transparent 70%)",
        }}
      />

      {/* 7. Idle glint: a bright band sweeps across now and then */}
      <motion.span
        initial={false}
        animate={reducedMotion ? { x: "-150%" } : { x: ["-150%", "650%"] }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : {
                duration: 1.6,
                ease: [0.4, 0, 0.2, 1],
                repeat: Infinity,
                repeatDelay: 7,
                delay,
              }
        }
        className="absolute -inset-y-[30%] left-0 w-[24%]"
        style={{
          skewX: -20,
          background: `linear-gradient(90deg,
            transparent 0%,
            rgba(255,255,255,0.10) 30%,
            rgba(255,255,255,0.45) 47%,
            rgba(255,255,255,0.12) 55%,
            rgba(255,255,255,0.25) 70%,
            transparent 100%)`,
        }}
      />

      {/* 8. Rim: edges reflect most (Fresnel). A gradient ring, bright at the
             top-left and bottom-right corners, with a hot spot that
             follows the pointer. */}
      <span
        className="absolute inset-0 rounded-[inherit]"
        style={{
          padding: 1.5,
          background: `
            radial-gradient(80px circle at var(--mx) var(--my), rgba(255,255,255,0.95), transparent 70%),
            linear-gradient(135deg,
              rgba(255,255,255,0.95) 0%,
              rgba(255,255,255,0.35) 22%,
              rgba(255,255,255,0.06) 45%,
              rgba(255,255,255,0.04) 58%,
              rgba(255,255,255,0.4) 82%,
              rgba(255,255,255,0.85) 100%)`,
          WebkitMask:
            "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          maskComposite: "exclude",
        }}
      />
    </span>
  );
}

/* --------------------------------------------------
   COMMON CLASSES
   transition-shadow only: a CSS transition on transform
   would fight the motion lift on hover.
-------------------------------------------------- */

const SURFACE_CLASS = [
  "group isolate relative overflow-hidden",
  "transition-shadow duration-300",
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
  contentClassName = "",
  "aria-label": ariaLabel,
  "aria-pressed": ariaPressed,
}: GlassButtonProps) {
  const reduce = useReducedMotion();
  const glass = useGlassSurface<HTMLElement>();

  const handleClick: MouseEventHandler<HTMLElement> = (event) => {
    if (disabled) {
      event.preventDefault();
      return;
    }

    onClick?.(event);
  };

  const content = (
    <>
      <GlassSurface reducedMotion={reduce} />

      <span className={["relative z-10 inline-flex items-center gap-3 font-semibold text-white [text-shadow:0_2px_8px_rgba(0,8,24,0.85)]", contentClassName].join(" ")}>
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
      aria-pressed={ariaPressed}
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

  return (
    <motion.div
      ref={glass.ref}
      onPointerMove={glass.onPointerMove}
      onPointerLeave={glass.onPointerLeave}
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={reduce || !interactive ? undefined : { y: -2 }}
      style={glassStyle(color, radius)}
      className={[SURFACE_CLASS, "block", className].join(" ")}
    >
      <GlassSurface reducedMotion={reduce} />

      <div className={["relative z-10 min-w-0", contentClassName].join(" ")}>
        {children}
      </div>
    </motion.div>
  );
}
