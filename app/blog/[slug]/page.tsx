import Link from "next/link";
import { notFound } from "next/navigation";
import { draftMode } from "next/headers";
import { Calendar, Clock, Mic } from "lucide-react";
import type { Metadata } from "next";
import CtaBand from "@/components/ui/CtaBand";
import JsonLd from "@/components/ui/JsonLd";
import PageHeader from "@/components/ui/PageHeader";
import { Section } from "@/components/ui/Section";
import TownCrierForm from "@/components/newsletter/TownCrierForm";
import { getPostBySlug, getPublishedPosts } from "@/lib/blog/posts";
import { buildMetadata } from "@/lib/seo";
import { APP_SIGNUP_HREF, SITE, absoluteUrl } from "@/lib/site";

export const revalidate = 300;

type Props = {
  params: { slug: string };
};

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

  const publishedDate = post.publishedAt || post.updatedAt;
  const formattedDate = new Date(publishedDate).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const blogSchema = {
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
      <JsonLd data={blogSchema} />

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

        <div className="callout" style={{ marginTop: 40 }}>
          <div>
            <span className="eyebrow">Hear Pyrexx AI Live</span>
            <h3>Test an emotionally intelligent AI receptionist built for your specialty</h3>
            <p>
              Stop losing 38% of patient calls to voicemail. Live in 14 business days&mdash;$1,000 setup + $1,000/mo Overflow or $1,500/mo Full-Time, with free Database Reactivation.
            </p>
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            <Link href="/demo/luxe-medspa" className="btn btn--primary">
              <Mic className="icon" style={{ width: 15, height: 15 }} aria-hidden="true" /> Test Live Voice Demo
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
      </Section>

      <CtaBand />
    </>
  );
}