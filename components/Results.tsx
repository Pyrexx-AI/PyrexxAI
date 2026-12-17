import { BarChart3, Clock, PhoneForwarded, TrendingUp } from "lucide-react";
import IconTile from "@/components/ui/IconTile";
import { Section, SectionHead } from "@/components/ui/Section";

const RESULTS = [
  {
    icon: PhoneForwarded,
    tone: "brand" as const,
    wide: true,
    title: "89% Patient Escalation Trust — Zero Trapped Callers",
    desc: "Patients leave 1-star reviews when robotic bots loop them. Pyrexx AI uses natural human pacing with instant 1-tap warm transfer to your staff line.",
  },
  {
    icon: BarChart3,
    tone: "violet" as const,
    title: "Live Call & Intent Analytics",
    desc: "See every consult request, PPO insurance question, reschedule, and staff transfer—never fly blind on ad spend again.",
  },
  {
    icon: Clock,
    tone: "green" as const,
    title: "Zero Hold Queue & <60s SMS",
    desc: "Up to 85% of missed callers never leave a voicemail. Concurrent answering captures every call after hours and during check-ins.",
  },
  {
    icon: TrendingUp,
    tone: "brand" as const,
    wide: true,
    title: "Free Patient Database Reactivation + Fewer No-Shows",
    desc: "Every active plan includes automated outreach to 6+ month overdue patients at $0 extra fee—filling cancellations and protecting daily revenue.",
  },
];

export default function Results() {
  return (
    <Section id="results" alt aria-labelledby="results-title">
      <SectionHead id="results-title" eyebrow="Why Clinics Switch" title="Solve Every Front-Desk Bottleneck" />
      <div className="grid grid--bento">
        {RESULTS.map((r) => (
          <article key={r.title} className={`card${r.wide ? " span-2" : ""}`} data-reveal>
            <IconTile icon={r.icon} tone={r.tone} />
            <h3>{r.title}</h3>
            <p>{r.desc}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}