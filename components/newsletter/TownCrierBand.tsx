"use client";

import { usePathname } from "next/navigation";
import TownCrierForm from "@/components/newsletter/TownCrierForm";

const HIDDEN_PREFIXES = [
  "/book-demo",
  "/contact",
  "/dashboard",
  "/demo",
  "/knowledgebase",
  "/privacy-policy",
  "/terms-of-service",
  "/blog/",
];

export default function TownCrierBand() {
  const pathname = usePathname();
  if (HIDDEN_PREFIXES.some((p) => pathname.startsWith(p))) {
    return null;
  }

  return (
    <section className="section section--alt" aria-labelledby="open-line-title" style={{ borderTop: "1px solid var(--line)" }}>
      <div className="wrap">
        <div
          className="card"
          style={{
            padding: "clamp(22px, 4vw, 38px)",
            display: "grid",
            gap: "clamp(18px, 3vw, 36px)",
            alignItems: "center",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          }}
        >
          <div>
            <span className="eyebrow">Free Clinic Playbook &middot; For Owners &amp; Practice Managers</span>
            <h2 id="open-line-title" style={{ fontSize: "clamp(20px, 2.8vw, 28px)", marginBottom: 10 }}>
              Recover 10+ Missed Patient Consults in 30 Days &mdash;{" "}
              <span className="text-gradient">Without Hiring Staff.</span>
            </h2>
            <p style={{ color: "var(--muted)", fontSize: 14, margin: 0 }}>
              Grab <strong>The Clinic Owner&apos;s 5-Minute Call-Capture Vault</strong> (6 copy-paste scripts for price-shoppers &amp; PPO callers, a 2-minute missed-call leak scorecard, and our 7-point HIPAA phone audit) &mdash; plus <strong>The Open Line</strong>, one 60-second daily clinic call-capture brief.
            </p>
          </div>
          <div>
            <TownCrierForm />
          </div>
        </div>
      </div>
    </section>
  );
}