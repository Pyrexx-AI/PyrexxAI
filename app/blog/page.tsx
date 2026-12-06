import Link from "next/link";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import type { Metadata } from "next";
import CtaBand from "@/components/ui/CtaBand";
import JsonLd from "@/components/ui/JsonLd";
import PageHeader from "@/components/ui/PageHeader";
import { Section } from "@/components/ui/Section";
import { getPublishedPosts } from "@/lib/blog/posts";
import { collectionPageSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { BOOK_DEMO_HREF } from "@/lib/site";

export const dynamic = "force-dynamic";

const DESCRIPTION =
  "Playbooks, benchmarks, and technical guides on AI voice receptionists, HIPAA compliance, EMR scheduling, and patient capture for private practice healthcare & wellness clinics.";

export const metadata: Metadata = buildMetadata({
  title: "Clinic Growth & AI Receptionist Blog",
  description: DESCRIPTION,
  path: "/blog",
});

export default async function BlogIndexPage() {
  const posts = await getPublishedPosts();

  return (
    <>
      <JsonLd
        data={collectionPageSchema({
          name: "Pyrexx AI Healthcare Blog",
          description: DESCRIPTION,
          path: "/blog",
          items: posts.map((p) => ({ name: p.title, path: `/blog/${p.slug}` })),
        })}
      />

      <PageHeader
        trail={[{ name: "Blog", path: "/blog" }]}
        eyebrow="Practice Growth & Voice AI Briefs"
        title={
          <>
            Front-Desk Playbooks for <span className="text-gradient">Private Healthcare.</span>
          </>
        }
        actions={
          <Link href={BOOK_DEMO_HREF} className="btn btn--primary">
            Book a Free Demo &rarr;
          </Link>
        }
      >
        Actionable research on missed-call capture, insurance FAQ workflows, HIPAA voice compliance, and EMR scheduling automation.
      </PageHeader>

      <Section>
        {posts.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: "clamp(28px, 6vw, 56px) 20px" }}>
            <div className="icon-tile" style={{ margin: "0 auto 12px" }}>
              <BookOpen className="icon" aria-hidden="true" />
            </div>
            <h2 style={{ fontSize: 20, marginBottom: 8 }}>First Articles Publishing Soon</h2>
            <p style={{ maxWidth: 480, margin: "0 auto 20px", color: "var(--muted)" }}>
              Our editorial guides are syncing now. In the meantime, explore our Canonical Knowledge Base or test a live specialty voice demo.
            </p>
            <Link href="/integrations" className="btn btn--primary">
              Explore EMR Integrations &rarr;
            </Link>
          </div>
        ) : (
          <div className="grid grid--2" style={{ gap: 18 }}>
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="card"
                style={{ display: "flex", flexDirection: "column", gap: 12 }}
              >
                {post.coverImage && (
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    style={{
                      width: "100%",
                      height: 200,
                      objectFit: "cover",
                      borderRadius: 12,
                      marginBottom: 4,
                    }}
                  />
                )}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                  <span className="tag">{post.tags[0] || "Clinic Operations"}</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, color: "var(--muted)" }}>
                    <Clock style={{ width: 13, height: 13 }} aria-hidden="true" /> {post.readingTimeMins} min read
                  </span>
                </div>
                <h2 style={{ fontSize: "clamp(18px, 2.2vw, 22px)", margin: 0 }}>{post.title}</h2>
                {post.excerpt && (
                  <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>{post.excerpt}</p>
                )}
                <span
                  style={{
                    marginTop: "auto",
                    paddingTop: 8,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 13,
                    fontWeight: 600,
                    color: "var(--brand-ink)",
                  }}
                >
                  Read Article <ArrowRight className="icon" style={{ width: 14, height: 14 }} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </Section>

      <CtaBand />
    </>
  );
}