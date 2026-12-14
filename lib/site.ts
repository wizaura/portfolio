/**
 * The site's public address, used for canonical links, the sitemap and
 * social previews. Set NEXT_PUBLIC_SITE_URL (e.g. https://yourdomain.com)
 * once the domain is final; on Vercel the production domain is used
 * automatically until then.
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");

  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;

  return "http://localhost:3000";
}

export const SITE_URL = resolveSiteUrl();
