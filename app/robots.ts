import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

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
        allow: ["/", "/api/knowledgebase", "/api/og"],
        disallow: [
          "/api/chat",
          "/api/voice",
          "/api/support",
          "/api/newsletter",
          "/api/cron",
          "/api/webhooks",
          "/api/blog",
          "/api/calendar",
          "/demo/",
        ],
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