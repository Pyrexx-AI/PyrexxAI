import { CheckCircle2, Lock, Settings } from "lucide-react";
import IconTile from "@/components/ui/IconTile";
import { Section, SectionHead } from "@/components/ui/Section";

const ITEMS = [
  { icon: Lock, tone: "green" as const, title: "HIPAA Compliant Architecture", desc: "End-to-end encryption in transit (TLS 1.3) and at rest (AES-256). Clinical calls run on BAA-covered telephony with zero PHI used to train public AI foundation models." },
  { icon: CheckCircle2, tone: "brand" as const, title: "Business Associate Agreement", desc: "We execute a signed BAA before launch, alongside deterministic emergency and 988 behavioral health escalation protocols." },
  { icon: Settings, tone: "violet" as const, title: "Voice AI You Control", desc: "Adjust your agent's name, greeting script, voice persona, and business hours inside your secure client dashboard while reviewing real call transcripts." },
];

export default function TrustHIPAA() {
  return (
    <Section aria-labelledby="trust-title">
      <SectionHead id="trust-title" eyebrow="Security" title="Built for Healthcare. Compliant by Design." />
      <div className="grid grid--3">
        {ITEMS.map((t) => (
          <article key={t.title} className="card" data-reveal>
            <IconTile icon={t.icon} tone={t.tone} />
            <h3>{t.title}</h3>
            <p>{t.desc}</p>
          </article>
        ))}
      </div>
      <blockquote className="pull-quote" data-reveal style={{ marginTop: 28 }}>
        &ldquo;With hundreds of large US healthcare breaches reported to HHS OCR every year, private practices need voice AI engineered around strict HIPAA containment from day one.&rdquo;
      </blockquote>
    </Section>
  );
}