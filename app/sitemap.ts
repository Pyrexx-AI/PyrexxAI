import type { MetadataRoute } from "next";
import { INTEGRATION_SLUGS } from "@/lib/content/integrations";
import { CLINIC_VERTICAL_SLUGS } from "@/lib/content/clinics";
import { getPublishedPosts } from "@/lib/blog/posts";
import { CONTENT_UPDATED, LEGAL_UPDATED, SITE } from "@/lib/site";

export const revalidate = 300;

type Entry = { path: string; priority: number; freq: MetadataRoute.Sitemap[number]["changeFrequency"]; updated?: string };

const PAGES: Entry[] = [
  { path: "", priority: 1.0, freq: "weekly" },
  { path: "/pricing", priority: 0.95, freq: "monthly" },
  { path: "/clinics", priority: 0.9, freq: "monthly" },
  { path: "/integrations", priority: 0.9, freq: "monthly" },
  { path: "/blog", priority: 0.9, freq: "weekly" },
  { path: "/ai-receptionist", priority: 0.9, freq: "monthly" },
  { path: "/website-building", priority: 0.9, freq: "monthly" },
  { path: "/database-reactivation", priority: 0.9, freq: "monthly" },
  { path: "/book-demo", priority: 0.95, freq: "monthly" },
  { path: "/dashboard", priority: 0.8, freq: "monthly" },
  { path: "/hipaa-compliance", priority: 0.8, freq: "monthly" },
  { path: "/about", priority: 0.8, freq: "monthly" },
  { path: "/contact", priority: 0.7, freq: "monthly" },
  { path: "/careers", priority: 0.5, freq: "monthly" },
  { path: "/knowledgebase", priority: 0.6, freq: "monthly" },
  { path: "/privacy-policy", priority: 0.4, freq: "yearly", updated: LEGAL_UPDATED },
  { path: "/terms-of-service", priority: 0.4, freq: "yearly", updated: LEGAL_UPDATED },
  ...CLINIC_VERTICAL_SLUGS.map((slug) => ({ path: `/clinics/${slug}`, priority: 0.88, freq: "monthly" as const })),
  ...INTEGRATION_SLUGS.map((slug) => ({ path: `/integrations/${slug}`, priority: 0.85, freq: "monthly" as const })),
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPublishedPosts(200);

  const staticEntries: MetadataRoute.Sitemap = PAGES.map((p) => ({
    url: `${SITE.url}${p.path}`,
    lastModified: new Date(p.updated ?? CONTENT_UPDATED),
    changeFrequency: p.freq,
    priority: p.priority,
  }));

  const blogEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE.url}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt || post.publishedAt || CONTENT_UPDATED),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticEntries, ...blogEntries];
}