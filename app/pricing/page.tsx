import Link from "next/link";
import { CheckCircle2, Moon, PhoneCall, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import CtaBand from "@/components/ui/CtaBand";
import IconTile from "@/components/ui/IconTile";
import JsonLd from "@/components/ui/JsonLd";
import PageHeader from "@/components/ui/PageHeader";
import { Section, SectionHead } from "@/components/ui/Section";
import { buildMetadata } from "@/lib/seo";
import { APP_SIGNUP_HREF, BOOK_DEMO_HREF, SITE, absoluteUrl } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Pricing: Overflow & Full-Time AI Receptionists",
  description:
    "Transparent pricing for private practice healthcare & wellness clinics: $1,000 initial EMR setup + $1,000/mo Overflow or $1,500/mo Full-Time AI Receptionist. Database Reactivation included free.",
  path: "/pricing",
});

const PLANS = [
  {
    id: "overflow",
    icon: Moon,
    tone: "brand" as const,
    badge: "Low-Friction Entry",
    name: "Overflow AI Receptionist",
    monthly: "$1,000",
    setup: "+ $1,000 one-time initial setup & EMR build",
    summary: "Captures every after-hours, weekend, lunch-break, and peak-spike call your front desk misses.",
    features: [
      "After-hours, weekends, holidays & busy-line overflow",
      "Keep your existing clinic number (Conditional Call Forwarding)",
      "Custom EMR / PMS booking integration within 14 business days",
      "Free Patient Database Reactivation add-on included",
      "HIPAA BAA executed before launch + real-time analytics",
      "Up to 2,500 call minutes/month included",
    ],
  },
  {
    id: "full_time",
    icon: PhoneCall,
    tone: "violet" as const,
    badge: "Most Popular",
    name: "Full-Time AI Receptionist",
    monthly: "$1,500",
    setup: "+ $1,000 one-time initial setup & EMR build",
    summary: "Answers 100% of inbound calls 24/7 with zero hold music—freeing staff to serve in-clinic patients.",
    features: [
      "100% 24/7 inbound call handling & instant scheduling",
      "Concurrent call capacity — zero hold queues or voicemail",
      "Insurance PPO / OON routing & deterministic 988 / clinical triage",
      "Free Patient Database Reactivation add-on included",
      "Weekly voice prompt tuning & priority engineering support",
      "HIPAA BAA executed before launch + up to 2,500 call mins/mo",
    ],
  },
];

const EMR_TIERS = [
  ["Direct Cloud REST APIs", "Jane App, Boulevard, Open Dental, Mindbody, Cliniko, Acuity, Square", "Live two-way schedule read/write within 14 business days"],
  ["Specialty & Bridge PMS", "Dentrix, Eaglesoft, SimplePractice, TherapyNotes, ChiroTouch, ModMed, DrChrono, AthenaHealth, eClinicalWorks", "Certified sync bridge, server connector, or staged intake workflow within 14 business days"],
  ["Unlisted / Custom EMR", "Any practice scheduler not listed above", "Bespoke integration built to order during onboarding"],
];

export default function PricingPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Pyrexx AI Pricing",
          url: absoluteUrl("/pricing"),
          isPartOf: { "@id": `${SITE.url}/#website` },
        }}
      />
      <PageHeader
        trail={[{ name: "Pricing", path: "/pricing" }]}
        eyebrow="Transparent Clinical Pricing"
        title={<>Predictable Front-Desk Coverage. <span className="text-gradient">Zero Payroll Overhead.</span></>}
        actions={
          <>
            <a href={APP_SIGNUP_HREF} className="btn btn--primary">Start Self-Serve Setup &rarr;</a>
            <Link href={BOOK_DEMO_HREF} className="btn btn--ghost">Book 15-Min Discovery Call</Link>
          </>
        }
      >
        Every plan includes custom clinical voice calibration, HIPAA Business Associate Agreement (BAA), 14-business-day launch, and Patient Database Reactivation at no additional cost.
      </PageHeader>

      <Section aria-label="AI Receptionist Packages">
        <div className="grid grid--2">
          {PLANS.map((p) => (
            <article key={p.id} className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <IconTile icon={p.icon} tone={p.tone} />
                <span className={p.id === "full_time" ? "tag" : "tag tag--muted"}>{p.badge}</span>
              </div>
              <h2 style={{ fontSize: 22, marginTop: 4 }}>{p.name}</h2>
              <p style={{ color: "var(--muted)", margin: 0 }}>{p.summary}</p>

              <div style={{ padding: "14px 0", borderBlock: "1px solid var(--line)" }}>
                <b className="text-gradient" style={{ fontSize: 34, lineHeight: 1 }}>{p.monthly}</b>
                <span style={{ color: "var(--muted)", fontSize: 14 }}> / month</span>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--ink)", marginTop: 6 }}>{p.setup}</div>
              </div>

              <div className="tag tag--ok" style={{ width: "fit-content" }}>
                <Sparkles style={{ width: 12, height: 12 }} aria-hidden="true" /> Free Database Reactivation Included
              </div>

              <ul className="check-list" style={{ marginBottom: 16 }}>
                {p.features.map((f) => (
                  <li key={f}>
                    <CheckCircle2 className="icon" aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <div style={{ marginTop: "auto", display: "grid", gap: 8 }}>
                <a href={`${APP_SIGNUP_HREF}?plan=${p.id}`} className="btn btn--primary btn--lg btn--block">
                  Get Started With {p.id === "overflow" ? "Overflow" : "Full-Time"} &rarr;
                </a>
                <Link href={BOOK_DEMO_HREF} className="btn btn--ghost btn--block">
                  Book Discovery Call First
                </Link>
              </div>
            </article>
          ))}
        </div>
      </Section>

      <Section alt aria-labelledby="emr-tiers-title">
        <SectionHead
          id="emr-tiers-title"
          eyebrow="EMR & PMS Compatibility"
          title="Built for how your practice actually schedules"
        >
          We support cloud REST APIs, on-premise dental/medical bridges, and bespoke scheduling workflows inside our 14-business-day launch SLA.
        </SectionHead>
        <div className="table-card table-card--stack">
          <table>
            <thead>
              <tr>
                <th scope="col">Integration Tier</th>
                <th scope="col">Supported Platforms</th>
                <th scope="col">Deployment Path</th>
              </tr>
            </thead>
            <tbody>
              {EMR_TIERS.map(([tier, systems, path]) => (
                <tr key={tier}>
                  <td>{tier}</td>
                  <td data-label="Supported Platforms">{systems}</td>
                  <td data-label="Deployment Path">{path}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <CtaBand />
    </>
  );
}