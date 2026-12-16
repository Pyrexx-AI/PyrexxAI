import { CheckCircle2, MessageSquare, PhoneCall, Smartphone, TrendingUp } from "lucide-react";
import IconTile from "@/components/ui/IconTile";
import { Section, SectionHead } from "@/components/ui/Section";

const OFFERS = [
  {
    icon: PhoneCall,
    tone: "brand" as const,
    title: "AI Receptionist",
    desc: "An emotionally intelligent voice AI that answers calls 24/7, explains insurance PPO options, enforces clinical/988 safety guardrails, and books straight into your EMR.",
    features: ["24/7 Inbound & Overflow Call Coverage", "Direct Cloud & Bridge EMR Booking", "PPO / Out-of-Network Insurance FAQs", "Free Database Reactivation Add-On"],
    stat: { icon: TrendingUp, text: "Eliminates after-hours voicemail and busy-line caller drop-off." },
  },
  {
    icon: MessageSquare,
    tone: "violet" as const,
    title: "AI Lead Intake Specialist",
    desc: "Instantly responds to website inquiries, SMS, and missed calls. Qualifies consultations, matches clinicians by specialty/panel, and converts inquiries into confirmed appointments.",
    features: ["Sub-60s Response on Web & SMS", "Specialty & Clinician Panel Matching", "Auto-Routing to EMR Schedule", "HIPAA-Aligned Clinical Intake Scripts"],
    stat: { icon: Smartphone, text: "Fast speed-to-lead protects paid Google & Meta ad ROI." },
    sample: "Do you take Delta Dental PPO or Aetna?",
  },
];

export default function Offerings() {
  return (
    <Section id="solutions" alt aria-labelledby="solutions-title">
      <SectionHead id="solutions-title" eyebrow="Solutions" title="The Complete AI Front Desk">
        We deploy custom-trained agents across all 11 healthcare and wellness specialties, letting your staff focus on the patients in front of them.
      </SectionHead>
      <div className="grid grid--2">
        {OFFERS.map((o) => (
          <article key={o.title} className="card" data-reveal>
            <IconTile icon={o.icon} tone={o.tone} />
            <h3>{o.title}</h3>
            <p>{o.desc}</p>
            {o.sample && (
              <div className="bubble bubble--in" style={{ marginTop: 12, maxWidth: "80%", fontSize: 13 }} aria-hidden="true">
                {o.sample}
              </div>
            )}
            <ul className="check-list">
              {o.features.map((f) => (
                <li key={f}>
                  <CheckCircle2 className="icon" aria-hidden="true" />
                  {f}
                </li>
              ))}
            </ul>
            <p className="pull-quote" style={{ fontSize: 13, display: "flex", gap: 8, alignItems: "center" }}>
              <o.stat.icon className="icon" aria-hidden="true" /> {o.stat.text}
            </p>
          </article>
        ))}
      </div>
    </Section>
  );
}