"use client";

import { usePathname } from "next/navigation";
import TownCrierForm from "@/components/newsletter/TownCrierForm";

const HIDDEN_PREFIXES = ["/book-demo", "/contact", "/dashboard", "/demo", "/knowledgebase", "/privacy-policy", "/terms-of-service", "/blog"];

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
            <span className="eyebrow">The Open Line · Free Clinic Playbook</span>
            <h2 id="open-line-title" style={{ fontSize: "clamp(20px, 2.8vw, 28px)", marginBottom: 10 }}>
              Stop Losing $5,500+/mo to <span className="text-gradient">Unanswered Calls.</span>
            </h2>
            <p style={{ color: "var(--muted)", fontSize: 14, margin: 0 }}>
              Get <strong>The 2026 Private Practice Call-Capture &amp; Script Kit</strong> free — 5 word-for-word price-shopper scripts, our after-hours ROI math sheet, and a 7-point HIPAA phone checklist, plus one 3-minute Tuesday brief.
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