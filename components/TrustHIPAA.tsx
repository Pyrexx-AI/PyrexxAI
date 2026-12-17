import { CheckCircle2, Lock, Settings } from "lucide-react";
import IconTile from "@/components/ui/IconTile";
import { Section, SectionHead } from "@/components/ui/Section";

const ITEMS = [
  {
    icon: Lock,
    tone: "green" as const,
    title: "Signed HIPAA BAA Before Launch",
    desc: "Generic $99/mo AI bots exclude PHI in fine print. Pyrexx AI executes a formal Business Associate Agreement prior to go-live with TLS 1.3 and AES-256 encryption.",
  },
  {
    icon: CheckCircle2,
    tone: "brand" as const,
    title: "Zero PHI Model Training & 988 Safety",
    desc: "Patient audio and transcripts never train public foundation models. Behavioral health and clinical triage routes enforce deterministic 988 & dedicated non-looping staff transfers.",
  },
  {
    icon: Settings,
    tone: "violet" as const,
    title: "Live Call & Intent Visibility",
    desc: "Review call transcripts, pickup rates, caller intents, and custom greeting/hours controls from one workspace without risking patient health data in marketing logs.",
  },
];

export default function TrustHIPAA() {
  return (
    <Section aria-labelledby="trust-title">
      <SectionHead id="trust-title" eyebrow="Security & Governance" title="Built for Healthcare. Compliant by Design." />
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
        &ldquo;86% of physicians cite data privacy as critical to AI adoption. Private practices require voice infrastructure with an executed HIPAA BAA and clear human escalation from day one.&rdquo;
      </blockquote>
    </Section>
  );
}