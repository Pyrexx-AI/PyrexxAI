import Link from "next/link";
import { BookOpen } from "lucide-react";
import type { Metadata } from "next";
import BlogExplorer from "@/components/blog/BlogExplorer";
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
  "Data-backed playbooks, call-intent benchmarks, and HIPAA technical guides for MedSpas, Dental, Behavioral Health, Dermatology, Chiropractic, PT, Audiology, GLP-1, and HRT clinics.";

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
          <>
            <Link href={BOOK_DEMO_HREF} className="btn btn--primary">
              Book a Free Demo &rarr;
            </Link>
            <Link href="/clinics" className="btn btn--ghost">
              Explore 11 Specialties
            </Link>
          </>
        }
      >
        Research-backed guides on missed-call capture, call &amp; intent analytics, HIPAA BAA voice compliance, and two-way EMR scheduling automation.
      </PageHeader>

      <Section>
        {posts.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: "clamp(28px, 6vw, 56px) 20px" }}>
            <div className="icon-tile" style={{ margin: "0 auto 12px" }}>
              <BookOpen className="icon" aria-hidden="true" />
            </div>
            <h2 style={{ fontSize: 20, marginBottom: 8 }}>First Articles Publishing Soon</h2>
            <p style={{ maxWidth: 480, margin: "0 auto 20px", color: "var(--muted)" }}>
              Our specialty research guides are syncing now from MIDAS. Explore our Canonical Knowledge Base or test a live specialty voice demo below.
            </p>
            <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
              <Link href="/clinics" className="btn btn--primary">
                Browse 11 Clinic Specialties &rarr;
              </Link>
              <Link href="/integrations" className="btn btn--ghost">
                EMR Integrations
              </Link>
            </div>
          </div>
        ) : (
          <BlogExplorer posts={posts} />
        )}
      </Section>

      <CtaBand />
    </>
  );
}