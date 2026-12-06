import Link from "next/link";
import { Mic, ShieldCheck, ArrowRight } from "lucide-react";
import IconTile, { toneAt } from "@/components/ui/IconTile";
import { Section, SectionHead } from "@/components/ui/Section";

const DEMO_SCENARIOS = [
  {
    slug: "luxe-medspa",
    specialty: "MedSpa & Aesthetics",
    title: "Price-Shopper to Booked Botox Consult",
    quote: "“Dermal fillers start at $650/syringe. Dr. Jenkins has Thursday at 2 PM open—shall I reserve that?”",
    meta: "Boulevard Sync · Zero Hold Time",
  },
  {
    slug: "bright-dental",
    specialty: "Dental & Orthodontics",
    title: "PPO Out-of-Network Question → Exam Booked",
    quote: "“We file all PPO claims electronically on your behalf. Dr. Chen can see you Tuesday at 9:30 AM.”",
    meta: "Open Dental REST · D0150 Exam",
  },
  {
    slug: "oaktree-counseling",
    specialty: "Behavioral Health (5–25 Clinicians)",
    title: "Insurance + Modality Matching & 988 Safety",
    quote: "“Mark Vance, LCSW takes Aetna and specializes in EMDR. He has Wednesday at 5:00 PM open.”",
    meta: "SimplePractice · 988 Guardrail",
  },
];

export default function AudioProofStrip() {
  return (
    <Section alt aria-labelledby="voice-proof-title">
      <SectionHead
        id="voice-proof-title"
        eyebrow="Hear The Difference"
        title="Test our emotionally intelligent voice agents live"
      >
        Don&apos;t guess how your patients will react. Click any specialty below to talk directly with a live simulation in your browser—no signup required.
      </SectionHead>
      <div className="grid grid--3">
        {DEMO_SCENARIOS.map((d, i) => (
          <Link key={d.slug} href={`/demo/${d.slug}`} className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }} data-reveal>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <IconTile icon={Mic} tone={toneAt(i)} />
              <span className="tag tag--muted">{d.specialty}</span>
            </div>
            <h3 style={{ marginTop: 4 }}>{d.title}</h3>
            <p style={{ fontStyle: "italic", color: "var(--ink)", margin: 0 }}>{d.quote}</p>
            <div style={{ marginTop: "auto", paddingTop: 10, display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12.5 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "var(--green-ink)", fontWeight: 600 }}>
                <ShieldCheck style={{ width: 14, height: 14 }} aria-hidden="true" /> {d.meta}
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "var(--brand-ink)", fontWeight: 700 }}>
                Audition <ArrowRight style={{ width: 13, height: 13 }} aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </Section>
  );
}