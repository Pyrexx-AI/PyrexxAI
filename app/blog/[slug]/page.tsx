import Link from "next/link";
import { notFound } from "next/navigation";
import { draftMode } from "next/headers";
import { ArrowRight, Calendar, Clock, Mic } from "lucide-react";
import type { Metadata } from "next";
import CtaBand from "@/components/ui/CtaBand";
import JsonLd from "@/components/ui/JsonLd";
import PageHeader from "@/components/ui/PageHeader";
import { Section } from "@/components/ui/Section";
import TownCrierForm from "@/components/newsletter/TownCrierForm";
import { getPostBySlug, getPublishedPosts, getRelatedPosts } from "@/lib/blog/posts";
import { CLINIC_VERTICALS, type ClinicVertical } from "@/lib/content/clinics";
import { INTEGRATIONS, type IntegrationDetail } from "@/lib/content/integrations";
import { faqSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { APP_SIGNUP_HREF, SITE, absoluteUrl } from "@/lib/site";

export const revalidate = 300;

type Props = {
  params: { slug: string };
};

const EMR_TAG_TO_SLUG: Record<string, string> = {
  "jane-app": "jane-app-medspa",
  boulevard: "boulevard-aesthetics",
  mindbody: "mindbody-dental",
  "open-dental": "open-dental-ai",
  dentrix: "dentrix-dental",
  simplepractice: "simplepractice-therapy",
  chirotouch: "chirotouch-rehab",
  "glp1-hrt": "glp1-hrt-clinics",
};

function resolveSpecialtyFromTags(tags: string[]): ClinicVertical {
  for (const tag of tags) {
    const clean = tag.toLowerCase().trim();
    if (CLINIC_VERTICALS[clean]) {
      return CLINIC_VERTICALS[clean];
    }
  }
  return CLINIC_VERTICALS.medspas;
}

function resolveIntegrationFromTags(tags: string[]): IntegrationDetail | null {
  for (const tag of tags) {
    const clean = tag.toLowerCase().trim();
    const mapped = EMR_TAG_TO_SLUG[clean] || clean;
    if (INTEGRATIONS[mapped]) {
      return INTEGRATIONS[mapped];
    }
  }
  return null;
}

function stripTags(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function extractFaqPairsFromHtml(html: string): Array<{ q: string; a: string }> {
  const faqHeadingIdx = html.search(/<h2[^>]*>[^<]*Frequently Asked Questions[^<]*<\/h2>/i);
  const scope = faqHeadingIdx >= 0 ? html.slice(faqHeadingIdx) : "";
  if (!scope) return [];

  const pairs: Array<{ q: string; a: string }> = [];
  const regex = /<h3[^>]*>([\s\S]*?)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/gi;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(scope)) !== null && pairs.length < 8) {
    const q = stripTags(match[1]);
    const a = stripTags(match[2]);
    if (q.length > 5 && a.length > 10) {
      pairs.push({ q, a });
    }
  }
  return pairs;
}

export async function generateStaticParams() {
  const posts = await getPublishedPosts(50);
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { isEnabled: isDraft } = draftMode();
  const post = await getPostBySlug(params.slug, { allowDraft: isDraft });
  if (!post) return {};

  return {
    ...buildMetadata({
      title: post.title,
      description: post.excerpt || `${post.title} — Pyrexx AI Healthcare Voice Guide`,
      path: `/blog/${post.slug}`,
      noIndex: post.status !== "published",
    }),
  };
}

export default async function BlogArticlePage({ params }: Props) {
  const { isEnabled: isDraft } = draftMode();
  const post = await getPostBySlug(params.slug, { allowDraft: isDraft });
  if (!post) notFound();

  const matchedClinic = resolveSpecialtyFromTags(post.tags);
  const matchedIntegration = resolveIntegrationFromTags(post.tags);
  const relatedPosts = await getRelatedPosts(post.slug, post.tags, 3);
  const extractedFaqs = extractFaqPairsFromHtml(post.contentHtml);

  const publishedDate = post.publishedAt || post.updatedAt;
  const formattedDate = new Date(publishedDate).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const blogSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    url: absoluteUrl(`/blog/${post.slug}`),
    datePublished: publishedDate,
    dateModified: post.updatedAt,
    author: { "@type": "Person", name: post.authorName },
    publisher: { "@id": `${SITE.url}/#organization` },
    image: post.coverImage || absoluteUrl(`/api/og?title=${encodeURIComponent(post.title)}`),
  };

  return (
    <>
      <JsonLd data={extractedFaqs.length > 0 ? [blogSchema, faqSchema(extractedFaqs)] : blogSchema} />

      <PageHeader
        trail={[
          { name: "Blog", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ]}
        eyebrow={post.status === "draft" ? "Draft Preview (Unpublished)" : post.tags[0] || "Pyrexx AI Brief"}
        title={post.title}
      >
        <span style={{ display: "inline-flex", flexWrap: "wrap", gap: "12px 20px", fontSize: 13.5, color: "var(--muted)" }}>
          <span>By {post.authorName}</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <Calendar style={{ width: 14, height: 14 }} aria-hidden="true" /> {formattedDate}
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <Clock style={{ width: 14, height: 14 }} aria-hidden="true" /> {post.readingTimeMins} min read
          </span>
        </span>
      </PageHeader>

      <Section narrow>
        {isDraft && (
          <div
            style={{
              padding: "10px 16px",
              borderRadius: 12,
              background: "var(--tint)",
              border: "1px solid var(--violet)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 24,
              fontSize: 13,
            }}
          >
            <span>
              <strong>Draft Preview Mode:</strong> This post is unpublished and hidden from visitors &amp; Google.
            </span>
            <a href={`/api/blog/disable-draft?slug=${post.slug}`} className="btn btn--ghost" style={{ height: 28, fontSize: 11.5 }}>
              Exit Preview
            </a>
          </div>
        )}

        {post.coverImage && (
          <img
            src={post.coverImage}
            alt={post.title}
            style={{
              width: "100%",
              maxHeight: 420,
              objectFit: "cover",
              borderRadius: 18,
              marginBottom: 28,
              boxShadow: "var(--shadow-card)",
            }}
          />
        )}

        <article
          className="blog-prose"
          dangerouslySetInnerHTML={{ __html: post.contentHtml }}
        />

        {/* Dynamic Specialty & EMR Cross-Link Callout */}
        <div className="callout" style={{ marginTop: 40 }}>
          <div>
            <span className="eyebrow">Hear {matchedClinic.shortName} AI Live</span>
            <h3>Test an emotionally intelligent AI receptionist built for {matchedClinic.shortName}</h3>
            <p>
              Stop losing high-LTV callers ({matchedClinic.avgLtv}) to hold queues and voicemail. Live in 14 business days&mdash;$1,000 setup + $1,000/mo Overflow or $1,500/mo Full-Time, with free Database Reactivation &amp; signed HIPAA BAA.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 10, fontSize: 13 }}>
              <Link href={`/clinics/${matchedClinic.slug}`} className="link-btn">
                {matchedClinic.shortName} Setup &rarr;
              </Link>
              {matchedIntegration && (
                <Link href={`/integrations/${matchedIntegration.slug}`} className="link-btn">
                  {matchedIntegration.emrName} Integration &rarr;
                </Link>
              )}
              <Link href="/dashboard" className="link-btn">
                Live Intent Analytics &rarr;
              </Link>
            </div>
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            <Link href={`/demo/${matchedClinic.demoSlug}`} className="btn btn--primary">
              <Mic className="icon" style={{ width: 15, height: 15 }} aria-hidden="true" /> Audition {matchedClinic.shortName} AI
            </Link>
            <a href={APP_SIGNUP_HREF} className="btn btn--inverse">
              Start Self-Serve Setup
            </a>
          </div>
        </div>

        <div className="card" style={{ marginTop: 24, padding: "clamp(20px, 4vw, 32px)" }}>
          <span className="eyebrow">Free 5-Min Practice Tool</span>
          <h3 style={{ fontSize: 20, margin: "0 0 8px" }}>
            Get The Clinic Owner&apos;s 5-Minute Call-Capture Vault
          </h3>
          <p style={{ margin: "0 0 18px", color: "var(--muted)", fontSize: 14 }}>
            Includes 6 copy-paste price-shopper &amp; PPO insurance scripts, a 2-minute call-leak scorecard, and our 7-point HIPAA phone audit.
          </p>
          <TownCrierForm />
        </div>

        {relatedPosts.length > 0 && (
          <div style={{ marginTop: 40 }}>
            <span className="eyebrow">Keep Reading</span>
            <h2 style={{ fontSize: 22, marginBottom: 16 }}>Related Clinic Playbooks</h2>
            <div className="grid grid--3">
              {relatedPosts.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/blog/${rel.slug}`}
                  className="card"
                  style={{ display: "flex", flexDirection: "column", gap: 8 }}
                >
                  <span className="tag tag--muted" style={{ width: "fit-content" }}>
                    {rel.tags[0] || "Playbook"}
                  </span>
                  <h3 style={{ fontSize: 15, margin: "4px 0" }}>{rel.title}</h3>
                  <span
                    style={{
                      marginTop: "auto",
                      paddingTop: 6,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      fontSize: 12.5,
                      fontWeight: 600,
                      color: "var(--brand-ink)",
                    }}
                  >
                    Read Brief <ArrowRight className="icon" style={{ width: 13, height: 13 }} aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </Section>

      <CtaBand />
    </>
  );
}