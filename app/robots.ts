import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

// AI assistants that crawl the web to answer questions and cite sources.
// "*" already allows them; naming them makes the welcome explicit, since
// some only act on rules that mention them.
const AI_CRAWLERS = [
  "GPTBot", // OpenAI training
  "OAI-SearchBot", // ChatGPT search
  "ChatGPT-User", // ChatGPT browsing on a user's behalf
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended", // Gemini
  "Applebot-Extended", // Apple Intelligence
  "CCBot", // Common Crawl, used by many models
  "Bingbot", // also powers Copilot
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Everyone, including search engines: the site, not the form endpoint.
      { userAgent: "*", allow: "/", disallow: "/api/" },
      { userAgent: AI_CRAWLERS, allow: "/", disallow: "/api/" },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
