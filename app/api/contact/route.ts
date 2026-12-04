import {
  adminEmail,
  confirmationEmail,
  type ContactSubmission,
} from "@/lib/contact-emails";

const MAX_BODY_SIZE = 12_000;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const services: Record<string, string> = {
  seo: "SEO",
  fullstack: "Full Stack",
  app: "App Development",
  other: "Something else",
};

const requestsByIp = new Map<string, { count: number; resetAt: number }>();

function consumeRateLimit(ip: string) {
  const now = Date.now();
  const existing = requestsByIp.get(ip);

  if (!existing || existing.resetAt <= now) {
    requestsByIp.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfter: 0 };
  }

  if (existing.count >= RATE_LIMIT_MAX) {
    return {
      allowed: false,
      retryAfter: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;

  if (requestsByIp.size > 500) {
    for (const [key, value] of requestsByIp) {
      if (value.resetAt <= now) requestsByIp.delete(key);
    }
  }

  return { allowed: true, retryAfter: 0 };
}

async function sendWithResend(input: {
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
}) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: input.from,
      to: [input.to],
      ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      subject: input.subject,
      text: input.text,
      html: input.html,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const details = await response.text().catch(() => "");
    throw new Error(`Resend returned ${response.status}: ${details}`);
  }
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_BODY_SIZE) {
    return Response.json({ error: "Your message is too large." }, { status: 413 });
  }

  if (!request.headers.get("content-type")?.includes("application/json")) {
    return Response.json({ error: "Send the contact form as JSON." }, { status: 415 });
  }

  let body: unknown;
  try {
    const rawBody = await request.text();
    if (rawBody.length > MAX_BODY_SIZE) {
      return Response.json({ error: "Your message is too large." }, { status: 413 });
    }
    body = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "The message could not be read." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ error: "Please check the form and try again." }, { status: 400 });
  }

  const fields = body as Record<string, unknown>;
  const honeypot = typeof fields.company === "string" ? fields.company.trim() : "";
  if (honeypot) return Response.json({ ok: true, confirmationSent: true });

  const name = typeof fields.name === "string" ? fields.name.trim() : "";
  const email = typeof fields.email === "string" ? fields.email.trim() : "";
  const message = typeof fields.message === "string" ? fields.message.trim() : "";
  const service = typeof fields.service === "string" ? services[fields.service] : undefined;

  if (
    name.length < 2 ||
    name.length > 80 ||
    /[\r\n\x00-\x1f\x7f]/.test(name)
  ) {
    return Response.json({ error: "Please enter a name between 2 and 80 characters." }, { status: 400 });
  }
  if (email.length > 254 || !emailPattern.test(email)) {
    return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (!service) {
    return Response.json({ error: "Please choose a service from the list." }, { status: 400 });
  }
  if (message.length < 10 || message.length > 5000) {
    return Response.json({ error: "Your message must be between 10 and 5,000 characters." }, { status: 400 });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const limit = consumeRateLimit(ip);
  if (!limit.allowed) {
    return Response.json(
      { error: "You’ve sent several messages. Please wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const admin = process.env.CONTACT_ADMIN_EMAIL;
  if (!apiKey || !from || !admin || !emailPattern.test(admin)) {
    console.error("Contact email is not configured. Set RESEND_API_KEY, CONTACT_FROM_EMAIL, and CONTACT_ADMIN_EMAIL.");
    return Response.json(
      { error: "The message service is not configured yet. Please try emailing me directly." },
      { status: 503 }
    );
  }

  const submission: ContactSubmission = { name, email, service, message };
  const adminMessage = adminEmail(submission);
  const visitorMessage = confirmationEmail(submission);

  const [adminResult, visitorResult] = await Promise.allSettled([
    sendWithResend({
      from,
      to: admin,
      replyTo: email,
      ...adminMessage,
    }),
    sendWithResend({
      from,
      to: email,
      replyTo: admin,
      ...visitorMessage,
    }),
  ]);

  if (adminResult.status === "rejected") {
    console.error("Failed to deliver portfolio enquiry to admin:", adminResult.reason);
    return Response.json(
      { error: "I couldn’t send your message just now. Please try again shortly." },
      { status: 502 }
    );
  }

  if (visitorResult.status === "rejected") {
    console.error("Portfolio enquiry was delivered, but its confirmation email failed:", visitorResult.reason);
  }

  return Response.json({
    ok: true,
    confirmationSent: visitorResult.status === "fulfilled",
  });
}
