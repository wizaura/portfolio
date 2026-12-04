"use client";

import { useId, useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowUpRight, Check } from "lucide-react";

import GlassButton from "@/components/ui/GlassButton";

const SERVICES = [
  { value: "seo", label: "SEO" },
  { value: "fullstack", label: "Full Stack" },
  { value: "app", label: "App Development" },
  { value: "other", label: "Something else" },
] as const;

type ServiceValue = (typeof SERVICES)[number]["value"];
type Status = "idle" | "sending" | "sent" | "error";

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const labelClass =
  "block font-mono text-[9px] tracking-[0.22em] text-[#91A8C3] [text-shadow:0_1px_12px_rgba(7,20,38,0.9)]";

const fieldClass =
  "mt-2 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-[#6F87A3] focus:border-[#48B8FF]/70 focus:bg-white/[0.07] aria-[invalid=true]:border-[#FF8FA3]/70";

function validate(name: string, email: string, message: string): FieldErrors {
  const errors: FieldErrors = {};

  if (name.trim().length < 2) errors.name = "Please enter your name.";
  if (!EMAIL_PATTERN.test(email.trim())) errors.email = "Please enter a valid email.";
  if (message.trim().length < 10)
    errors.message = "Please write at least a couple of sentences.";

  return errors;
}

export default function ContactForm() {
  const uid = useId();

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
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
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
    <div className="relative flex h-full min-h-[560px] flex-col p-6 sm:p-9">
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
            <span className="flex size-14 items-center justify-center bg-[linear-gradient(145deg,rgba(105,217,197,0.3),rgba(72,184,255,0.1)_55%,rgba(7,20,38,0.5))] text-[#9DF0DF] shadow-[0_0_30px_rgba(105,217,197,0.25)] [clip-path:polygon(18%_0,82%_0,100%_24%,90%_82%,62%_100%,0_76%,0_20%)]">
              <Check size={24} strokeWidth={1.8} />
            </span>

            <p className="mt-8 font-mono text-[10px] tracking-[0.24em] text-[#79D0FF]">
              MESSAGE SENT
            </p>
            <h3 className="mt-3 font-display text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">
              Thanks, {name.trim().split(" ")[0]}.
            </h3>
            <p className="mt-4 max-w-sm text-sm leading-7 text-[#B4C8DC]">
              {confirmationSent
                ? `I’ve received your message and sent a confirmation to ${email.trim()}. I’ll get back to you soon.`
                : "I’ve received your message and will reply soon. I couldn’t send an automatic confirmation email."}
            </p>

            <button
              type="button"
              onClick={reset}
              className="mt-8 font-mono text-[10px] tracking-[0.2em] text-[#79D0FF] transition-colors hover:text-white"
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
            <p className="font-mono text-[10px] tracking-[0.24em] text-[#79D0FF] [text-shadow:0_1px_12px_rgba(7,20,38,0.9)]">
              SEND A MESSAGE
            </p>
            <h3 className="mt-3 font-display text-3xl font-semibold tracking-[-0.04em] text-white [text-shadow:0_2px_24px_rgba(7,20,38,0.8)] sm:text-4xl">
              Tell me about your <span className="text-gradient">project.</span>
            </h3>

            <div className="mt-8 grid gap-5 sm:grid-cols-2">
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
                  <p id={`${uid}-name-error`} className="mt-2 text-xs text-[#FF8FA3]">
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
                  placeholder="you@example.com"
                  maxLength={254}
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby={errors.email ? `${uid}-email-error` : undefined}
                  className={fieldClass}
                />
                {errors.email && (
                  <p id={`${uid}-email-error`} className="mt-2 text-xs text-[#FF8FA3]">
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            <fieldset className="mt-6">
              <legend className={labelClass}>I&apos;M LOOKING FOR</legend>
              <div className="mt-3 flex flex-wrap gap-2">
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
                    <span className="block bg-white/[0.05] px-4 py-2.5 font-mono text-[10px] tracking-wide text-[#B4C8DC] transition-colors [clip-path:polygon(8px_0,100%_0,calc(100%-8px)_100%,0_100%)] hover:bg-white/[0.1] peer-checked:bg-[#48B8FF]/30 peer-checked:text-white peer-focus-visible:bg-[#48B8FF]/20">
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-6">
              <label htmlFor={`${uid}-message`} className={labelClass}>
                MESSAGE
              </label>
              <textarea
                id={`${uid}-message`}
                name="message"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="What are you building, and how can I help?"
                maxLength={5000}
                aria-invalid={errors.message ? true : undefined}
                aria-describedby={errors.message ? `${uid}-message-error` : undefined}
                className={`${fieldClass} resize-y`}
              />
              {errors.message && (
                <p id={`${uid}-message-error`} className="mt-2 text-xs text-[#FF8FA3]">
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

            <div className="mt-auto flex flex-wrap items-center gap-5 pt-8">
              <GlassButton
                type="submit"
                disabled={status === "sending"}
                icon={<ArrowUpRight size={17} />}
              >
                {status === "sending" ? "Sending..." : "Send message"}
              </GlassButton>

              <p
                role="status"
                aria-live="polite"
                className="min-h-5 text-xs leading-5 text-[#FF8FA3]"
              >
                {status === "error" ? serverError : ""}
              </p>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
