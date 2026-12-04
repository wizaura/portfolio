import Image from "next/image";
import {
  ArrowUp,
  ArrowUpRight,
  Mail,
} from "lucide-react";

const navLinks = [
  ["About", "#about"],
  ["Expertise", "#skills"],
  ["Projects", "#projects"],
  ["Contact", "#contact"],
] as const;

const socialLinks = [
  { label: "LinkedIn", href: "https://linkedin.com/in/melbinmathewm", kind: "linkedin" },
  { label: "GitHub", href: "https://github.com/melbinmathewm", kind: "github" },
  { label: "Instagram", href: "https://instagram.com/melbinmathewm", kind: "instagram" },
] as const;

function SocialMark({ kind }: { kind: (typeof socialLinks)[number]["kind"] }) {
  if (kind === "linkedin") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[14px] fill-current">
        <path d="M5.2 3.4a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 0 1 4.4 0ZM1.2 8h3.7v14H1.2V8Zm6 0h3.6v1.9h.1c.5-1 1.8-2.3 3.8-2.3 4 0 4.8 2.6 4.8 6V22h-3.8v-7.4c0-1.8 0-4-2.4-4s-2.8 1.9-2.8 3.9V22H7.2V8Z" />
      </svg>
    );
  }

  if (kind === "github") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[14px] fill-current">
        <path d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.76-.24.76-.54v-2.1c-3.1.68-3.76-1.32-3.76-1.32-.51-1.3-1.24-1.65-1.24-1.65-1.01-.69.08-.68.08-.68 1.12.08 1.7 1.15 1.7 1.15 1 .1.1 2.57 3.02 1.82.1-.71.4-1.2.69-1.48-2.48-.28-5.09-1.24-5.09-5.53 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.3-2.62 5.24-5.12 5.52.4.35.75 1.03.75 2.08v3.09c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .8Z" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-[14px] fill-none stroke-current"
      strokeWidth="1.8"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.7" r=".8" className="fill-current stroke-none" />
    </svg>
  );
}

const panelShape =
  "polygon(1.2% 0, 28% 1.4%, 54% 0, 76% 1.3%, 99.2% 0, 100% 36%, 98.8% 98%, 72% 100%, 46% 98.7%, 23% 100%, 0 98%, 0.8% 58%)";

export default function Footer() {
  return (
    <footer className="relative isolate overflow-hidden px-6 pb-7 pt-4 text-[#F0F6FF] sm:px-12 lg:px-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-px max-w-[1500px] bg-gradient-to-r from-transparent via-[#8BD8FF]/45 to-transparent"
      />

      <div className="mx-auto max-w-[1500px]">
        <div className="relative p-px" style={{ clipPath: panelShape }}>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(120deg,rgba(130,211,255,0.72),rgba(48,145,205,0.32)_24%,rgba(72,184,255,0.56)_58%,rgba(39,128,190,0.38)_82%,rgba(160,224,255,0.68))]"
            style={{ clipPath: panelShape }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-px bg-[linear-gradient(132deg,rgba(20,69,108,0.7),rgba(7,24,44,0.76)_48%,rgba(13,47,76,0.72))] backdrop-blur-xl"
            style={{ clipPath: panelShape, backdropFilter: "blur(14px) saturate(155%)" }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              clipPath: panelShape,
              background:
                "linear-gradient(112deg, transparent 22%, rgba(119,207,255,0.24) 31%, rgba(183,229,255,0.08) 34%, transparent 41%), radial-gradient(ellipse at 84% 0%, rgba(48,151,215,0.25), transparent 42%), linear-gradient(180deg, rgba(72,184,255,0.08), transparent 24%, transparent 82%, rgba(35,121,177,0.13))",
            }}
          />

          <div className="relative z-10 grid gap-8 px-6 py-7 sm:px-9 sm:py-8 lg:grid-cols-[1.3fr_1fr_1fr] lg:items-center lg:gap-10">
            <div>
              <a href="#home" className="inline-flex items-center gap-3">
                <span className="flex size-10 items-center justify-center border border-[#72C9FF]/45 bg-[linear-gradient(145deg,rgba(72,184,255,0.26),rgba(25,92,137,0.12)_54%,rgba(7,20,38,0.52))] shadow-[inset_0_1px_0_rgba(183,229,255,0.2)] [clip-path:polygon(15%_0,84%_3%,100%_21%,96%_83%,80%_100%,7%_94%,0_76%,4%_14%)]">
                  <Image
                    src="/images/logo.png"
                    alt=""
                    width={36}
                    height={36}
                    className="size-full object-contain"
                  />
                </span>
                <span>
                  <span className="block font-display text-sm font-bold tracking-[0.14em] text-white">
                    MELBIN MATHEW<span className="text-[#48B8FF]">.</span>
                  </span>
                  <span className="mt-1 block font-mono text-[9px] tracking-[0.2em] text-[#91A8C3]">
                    FULL STACK DEVELOPER
                  </span>
                </span>
              </a>
              <p className="mt-4 max-w-xs text-xs leading-6 text-[#AFC3D7]">
                Thoughtful digital experiences, engineered to go further.
              </p>
            </div>

            <nav aria-label="Footer navigation">
              <p className="mb-3 font-mono text-[9px] tracking-[0.24em] text-[#79D0FF]">
                EXPLORE
              </p>
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {navLinks.map(([label, href]) => (
                  <li key={label}>
                    <a
                      href={href}
                      className="text-xs text-[#B4C8DC] transition-colors hover:text-white focus-visible:text-white"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <p className="mb-3 font-mono text-[9px] tracking-[0.24em] text-[#79D0FF]">
                FIND ME ELSEWHERE
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-3">
                {socialLinks.map(({ label, href, kind }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="inline-flex items-center gap-2 text-xs text-[#B4C8DC] transition-colors hover:text-white"
                  >
                    <span className="text-[#79D0FF]">
                      <SocialMark kind={kind} />
                    </span>
                    {label}
                    <ArrowUpRight size={11} className="text-[#7893AE]" />
                  </a>
                ))}
                <a
                  href="mailto:melbinmathew.dev@gmail.com"
                  className="inline-flex items-center gap-2 text-xs text-[#B4C8DC] transition-colors hover:text-white"
                >
                  <Mail size={14} className="text-[#79D0FF]" />
                  Email
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 px-1 pt-5 font-mono text-[9px] tracking-[0.12em] text-[#d0c4c4] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <span suppressHydrationWarning>{new Date().getFullYear()}</span>{" "}
            MELBIN MATHEW. ALL RIGHTS RESERVED.
          </p>
          <a
            href="#home"
            className="group inline-flex items-center gap-2 self-start text-[#AFC3D7] transition-colors hover:text-white sm:self-auto"
          >
            BACK TO TOP
            <ArrowUp size={12} className="transition-transform group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
