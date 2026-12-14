"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Clock, Mail } from "lucide-react";

import ContactScene from "@/components/contact/ContactScene";
import GlassButton from "@/components/ui/GlassButton";

import { contactSteps, person } from "./content";

const CONTACT_EMAIL = person.email;

/*
 * Contact, written to make reaching out feel easy: a clear promise on the
 * left, a short form in the glass card on the right.
 * Values match what /api/contact accepts; only the labels are client-facing.
 */
const SERVICES = [
  { value: "fullstack", label: "A website" },
  { value: "app", label: "An app" },
  { value: "seo", label: "SEO" },
  { value: "other", label: "Something else" },
] as const;

type ServiceValue = (typeof SERVICES)[number]["value"];
type Status = "idle" | "sending" | "sent" | "error";

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

const steps = contactSteps;

// lucide-react no longer ships brand icons, so the LinkedIn mark is inline.
function LinkedInMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.5h.05c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.78 2.5 4.78 5.75v5.7h-4v-5.05c0-1.2-.02-2.75-1.7-2.75-1.7 0-1.95 1.3-1.95 2.65v5.15h-4v-11Z" />
    </svg>
  );
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ease = [0.22, 1, 0.36, 1] as const;

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease },
});

const labelClass =
  "block font-mono text-[9px] tracking-[0.22em] text-[#91A8C3]";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white outline-none transition-colors placeholder:text-[#6F87A3] focus:border-[#48B8FF]/70 focus:bg-white/[0.07] aria-[invalid=true]:border-[#FF8FA3]/70";

function validate(name: string, email: string, message: string): FieldErrors {
  const errors: FieldErrors = {};
  if (name.trim().length < 2) errors.name = "Please enter your name.";
  if (!EMAIL_PATTERN.test(email.trim())) errors.email = "Please enter a valid email.";
  if (message.trim().length < 10)
    errors.message = "Please write at least a couple of sentences.";
  return errors;
}

export default function ContactSlide() {
  const uid = useId();
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState<ServiceValue>("fullstack");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState(""); // honeypot

  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState("");
  const [confirmationSent, setConfirmationSent] = useState(true);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const found = validate(name, email, message);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setStatus("sending");
    setServerError("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, service, message, company }),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
        confirmationSent?: boolean;
      } | null;

      if (!response.ok) {
        throw new Error(data?.error ?? "Something went wrong. Please try again.");
      }

      setConfirmationSent(data?.confirmationSent !== false);
      setStatus("sent");
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "Something went wrong. Please try again."
      );
      setStatus("error");
    }
  }

  function reset() {
    setName("");
    setEmail("");
    setMessage("");
    setService("fullstack");
    setErrors({});
    setServerError("");
    setConfirmationSent(true);
    setStatus("idle");
  }

  return (
    <section
      id="contact"
      className="relative isolate h-full overflow-hidden text-[#F0F6FF]"
    >
      <div className="relative z-10 mx-auto flex h-full max-w-[1500px] items-end px-5 pb-28 pt-16 sm:px-12 sm:pt-20 lg:items-center lg:px-20 lg:pb-28 lg:pt-20">
        <div className="grid w-full items-center gap-4 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 xl:gap-20">
          {/* ---------- Left: the invitation ---------- */}
          <div className="max-w-[620px]">
            <motion.div {...rise(0)} className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="h-px w-10 bg-[#48B8FF]" />
              <p className="font-mono text-[10px] tracking-[0.3em] text-[#72CEFF] sm:text-xs">
                CONTACT
              </p>
              <span className="flex items-center gap-2 font-mono text-[9px] tracking-[0.15em] text-[#B4C8DC]">
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#69D9C5] opacity-60" />
                  <span className="relative size-1.5 rounded-full bg-[#69D9C5] shadow-[0_0_10px_#69D9C5]" />
                </span>
                OPEN TO NEW PROJECTS
              </span>
            </motion.div>

            <motion.h2
              {...rise(0.05)}
              className="mt-3 font-display text-[2.1rem] font-bold leading-[1.02] tracking-[-0.055em] text-white drop-shadow-[0_4px_30px_rgba(7,20,38,0.7)] sm:mt-5 sm:text-5xl 2xl:text-6xl"
            >
              Got an idea?
              <br />
              <span className="text-gradient">Let&apos;s make it real.</span>
            </motion.h2>

            <motion.p
              {...rise(0.12)}
              className="mt-4 hidden max-w-xl text-base leading-7 text-[#B4C8DC] [text-shadow:0_2px_24px_rgba(7,20,38,0.85)] sm:block"
            >
              Tell me what you&apos;re planning, whether it&apos;s a new website,
              an app or a fresh start for something that already exists.
              I&apos;ll get back to you with honest thoughts on how to bring it
              to life.
            </motion.p>

            {/* How it works (laptops) */}
            <motion.ol {...rise(0.2)} className="mt-6 hidden space-y-3 lg:block">
              {steps.map((step, index) => (
                <li key={step.title} className="flex items-start gap-4">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#8BD8FF]/35 bg-[#48B8FF]/[0.07] font-mono text-[10px] text-[#8BD8FF]">
                    0{index + 1}
                  </span>
                  <span className="pt-0.5">
                    <span className="block text-sm font-medium text-white">
                      {step.title}
                    </span>
                    <span className="block text-xs text-[#91A8C3]">{step.detail}</span>
                  </span>
                </li>
              ))}
            </motion.ol>

            {/* Direct lines (laptops and tablets) */}
            <motion.div
              {...rise(0.28)}
              className="mt-6 hidden flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 sm:flex"
            >
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="group flex items-center gap-2 text-sm text-white transition-colors hover:text-[#8BD8FF]"
              >
                <Mail size={15} className="text-[#48B8FF]" />
                {CONTACT_EMAIL}
                <ArrowUpRight
                  size={13}
                  className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
              <a
                href="https://linkedin.com/in/melbinmathewm"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-sm text-[#C9DBEC] transition-colors hover:text-white"
              >
                <LinkedInMark className="size-[15px] text-[#48B8FF]" />
                LinkedIn
              </a>
              <span className="flex items-center gap-2 text-xs text-[#91A8C3]">
                <Clock size={13} className="text-[#69D9C5]" />
                Usually replies within a day
              </span>
            </motion.div>
          </div>

          {/* ---------- Right: the form, on glass ---------- */}
          <div className="relative">
            <ContactScene count={1} cardRefs={cardRefs} hover={false} tint="green" />
            <motion.div
              ref={(element) => {
                cardRefs.current[0] = element;
              }}
              initial={{ opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.75, delay: 0.12, ease }}
              className="relative z-10 p-2 sm:p-4"
            >
              <div className="relative flex min-h-[420px] flex-col p-5 sm:min-h-[470px] sm:p-8">
                <AnimatePresence mode="wait" initial={false}>
                  {status === "sent" ? (
                    <motion.div
                      key="sent"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.35 }}
                      role="status"
                      className="flex flex-1 flex-col items-start justify-center"
                    >
                      <span className="flex size-14 items-center justify-center rounded-full bg-[#69D9C5]/15 text-[#9DF0DF] shadow-[0_0_30px_rgba(105,217,197,0.25)]">
                        <Check size={24} strokeWidth={1.8} />
                      </span>
                      <p className="mt-7 font-mono text-[10px] tracking-[0.24em] text-[#79D0FF]">
                        MESSAGE SENT
                      </p>
                      <h3 className="mt-3 font-display text-3xl font-semibold tracking-[-0.04em] text-white">
                        Thanks, {name.trim().split(" ")[0]}.
                      </h3>
                      <p className="mt-3 max-w-sm text-sm leading-7 text-[#B4C8DC]">
                        {confirmationSent
                          ? `I’ve received your message and sent a confirmation to ${email.trim()}. I’ll get back to you soon.`
                          : "I’ve received your message and will reply soon. I couldn’t send an automatic confirmation email."}
                      </p>
                      <button
                        type="button"
                        onClick={reset}
                        className="mt-7 font-mono text-[10px] tracking-[0.2em] text-[#79D0FF] transition-colors hover:text-white"
                      >
                        SEND ANOTHER MESSAGE
                      </button>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      onSubmit={onSubmit}
                      noValidate
                      className="flex flex-1 flex-col"
                    >
                      <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-3 sm:pb-4">
                        <p className="font-mono text-[9px] tracking-[0.24em] text-[#79D0FF] sm:text-[10px]">
                          START A PROJECT
                        </p>
                        <span className="font-mono text-[9px] tracking-[0.15em] text-[#B4C8DC]">
                          TAKES 1 MINUTE
                        </span>
                      </div>

                      <h3 className="mt-4 hidden font-display text-2xl font-semibold tracking-[-0.04em] text-white [text-shadow:0_2px_24px_rgba(7,20,38,0.8)] sm:block sm:text-3xl">
                        Tell me about your <span className="text-gradient">project.</span>
                      </h3>

                      <div className="mt-4 grid grid-cols-2 gap-3 sm:mt-5 sm:gap-4">
                        <div>
                          <label htmlFor={`${uid}-name`} className={labelClass}>
                            NAME
                          </label>
                          <input
                            id={`${uid}-name`}
                            name="name"
                            type="text"
                            autoComplete="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your name"
                            maxLength={80}
                            aria-invalid={errors.name ? true : undefined}
                            aria-describedby={errors.name ? `${uid}-name-error` : undefined}
                            className={fieldClass}
                          />
                          {errors.name && (
                            <p id={`${uid}-name-error`} className="mt-1.5 text-xs text-[#FF8FA3]">
                              {errors.name}
                            </p>
                          )}
                        </div>
                        <div>
                          <label htmlFor={`${uid}-email`} className={labelClass}>
                            EMAIL
                          </label>
                          <input
                            id={`${uid}-email`}
                            name="email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@company.com"
                            maxLength={254}
                            aria-invalid={errors.email ? true : undefined}
                            aria-describedby={errors.email ? `${uid}-email-error` : undefined}
                            className={fieldClass}
                          />
                          {errors.email && (
                            <p id={`${uid}-email-error`} className="mt-1.5 text-xs text-[#FF8FA3]">
                              {errors.email}
                            </p>
                          )}
                        </div>
                      </div>

                      <fieldset className="mt-4 sm:mt-5">
                        <legend className={labelClass}>I&apos;M LOOKING FOR</legend>
                        <div className="mt-2 flex flex-wrap gap-1.5 sm:gap-2">
                          {SERVICES.map((option) => (
                            <label key={option.value} className="cursor-pointer">
                              <input
                                type="radio"
                                name="service"
                                value={option.value}
                                checked={service === option.value}
                                onChange={() => setService(option.value)}
                                className="peer sr-only"
                              />
                              <span className="block rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs text-[#B4C8DC] transition-colors hover:bg-white/[0.08] peer-checked:border-[#8BD8FF]/60 peer-checked:bg-[#48B8FF]/20 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-[#79D0FF] sm:px-3.5 sm:py-2">
                                {option.label}
                              </span>
                            </label>
                          ))}
                        </div>
                      </fieldset>

                      <div className="mt-4 sm:mt-5">
                        <label htmlFor={`${uid}-message`} className={labelClass}>
                          YOUR PROJECT
                        </label>
                        <textarea
                          id={`${uid}-message`}
                          name="message"
                          rows={3}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="What are you building, and what would success look like?"
                          maxLength={5000}
                          aria-invalid={errors.message ? true : undefined}
                          aria-describedby={errors.message ? `${uid}-message-error` : undefined}
                          className={`${fieldClass} resize-none`}
                        />
                        {errors.message && (
                          <p id={`${uid}-message-error`} className="mt-1.5 text-xs text-[#FF8FA3]">
                            {errors.message}
                          </p>
                        )}
                      </div>

                      {/* Honeypot: hidden from people and screen readers; bots fill it. */}
                      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                        <label>
                          Company
                          <input
                            type="text"
                            name="company"
                            tabIndex={-1}
                            autoComplete="off"
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                          />
                        </label>
                      </div>

                      <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-5">
                        <GlassButton
                          type="submit"
                          color="#48B8FF"
                          disabled={status === "sending"}
                          icon={<ArrowUpRight size={17} />}
                        >
                          {status === "sending" ? "Sending..." : "Send my project"}
                        </GlassButton>

                        {status === "error" ? (
                          <p role="status" aria-live="polite" className="text-xs leading-5 text-[#FF8FA3]">
                            {serverError}
                          </p>
                        ) : (
                          <a
                            href={`mailto:${CONTACT_EMAIL}`}
                            className="text-xs text-[#91A8C3] transition-colors hover:text-white sm:hidden"
                          >
                            or email me directly
                          </a>
                        )}
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
