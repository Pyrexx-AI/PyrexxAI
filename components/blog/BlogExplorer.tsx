"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import type { BlogPost } from "@/lib/blog/posts";

interface ClusterFilter {
  id: string;
  label: string;
  tags: string[];
}

const CLUSTERS: ClusterFilter[] = [
  { id: "all", label: "All Playbooks", tags: [] },
  {
    id: "medspas",
    label: "MedSpas",
    tags: ["medspas", "boulevard", "mindbody", "jane-app"],
  },
  {
    id: "dental",
    label: "Dental & Ortho",
    tags: ["dental", "cosmetic-dentistry", "orthodontics", "open-dental", "dentrix"],
  },
  {
    id: "behavioral",
    label: "Behavioral Health",
    tags: ["behavioral-health", "simplepractice"],
  },
  {
    id: "rehab",
    label: "Derm, Chiro & PT",
    tags: ["dermatology", "chiropractic", "physical-therapy", "chirotouch", "audiology"],
  },
  {
    id: "glp1",
    label: "GLP-1 & HRT",
    tags: ["medical-weight-loss", "hormone-therapy", "glp1-hrt"],
  },
  {
    id: "ops",
    label: "HIPAA & Analytics",
    tags: ["hipaa-compliance", "call-analytics", "pricing-roi", "database-reactivation"],
  },
];

export default function BlogExplorer({ posts }: { posts: BlogPost[] }) {
  const [activeCluster, setActiveCluster] = useState<string>("all");

  const activeDef = CLUSTERS.find((c) => c.id === activeCluster) || CLUSTERS[0];
  const filtered =
    activeDef.id === "all"
      ? posts
      : posts.filter((post) =>
          post.tags.some((t) => activeDef.tags.includes(t.toLowerCase().trim()))
        );

  return (
    <>
      <div className="blog-filters" role="group" aria-label="Filter clinic guides by specialty or topic">
        {CLUSTERS.map((c) => (
          <button
            key={c.id}
            type="button"
            className="blog-filter-pill"
            aria-pressed={activeCluster === c.id}
            onClick={() => setActiveCluster(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "36px 20px" }}>
          <h2 style={{ fontSize: 18, marginBottom: 8 }}>No guides published under this topic yet</h2>
          <p style={{ margin: "0 auto 16px", maxWidth: 460, color: "var(--muted)" }}>
            New specialty teardowns publish continuously from MIDAS. Explore all articles or browse our specialty clinic pages directly.
          </p>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
            <button type="button" className="btn btn--primary" onClick={() => setActiveCluster("all")}>
              Show All Playbooks
            </button>
            <Link href="/clinics" className="btn btn--ghost">
              Browse 11 Clinic Specialties
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid--2" style={{ gap: 18 }}>
          {filtered.map((post) => (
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
    </>
  );
}