import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/**
 * Search, AEO, and GEO Indexing Policy:
 * Public marketing pages, /blog, /clinics, /integrations, and /knowledgebase
 * are open to Googlebot, Google-Extended (Gemini App + Vertex AI grounding),
 * OpenAI, Anthropic, Perplexity, Bing, and Apple crawlers.
 * Private APIs and individualized cold-outreach /demo/* previews stay disallowed.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/demo/"],
      },
      {
        userAgent: [
          "Googlebot",
          "Google-Extended",
          "Google-NotebookLM",
          "Google-Agent",
          "Gemini-Deep-Research",
          "OAI-SearchBot",
          "ChatGPT-User",
          "GPTBot",
          "Claude-SearchBot",
          "Claude-User",
          "Claude-Web",
          "ClaudeBot",
          "PerplexityBot",
          "Perplexity-User",
          "Bingbot",
          "Applebot",
          "Applebot-Extended",
          "CCBot",
        ],
        allow: ["/", "/api/knowledgebase"],
        disallow: ["/api/chat", "/api/voice", "/api/support", "/api/newsletter", "/api/cron", "/api/webhooks", "/demo/"],
      },
      {
        userAgent: ["Bytespider"],
        disallow: "/",
      },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}