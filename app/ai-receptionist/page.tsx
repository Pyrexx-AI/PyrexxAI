import Link from "next/link";
import { CalendarClock, CheckCircle2, Link2, RefreshCw, Target } from "lucide-react";
import type { Metadata } from "next";
import CtaBand from "@/components/ui/CtaBand";
import IconTile, { toneAt } from "@/components/ui/IconTile";
import JsonLd from "@/components/ui/JsonLd";
import PageHeader from "@/components/ui/PageHeader";
import { Section, SectionHead } from "@/components/ui/Section";
import { INTEGRATIONS } from "@/lib/content/integrations";
import { buildMetadata } from "@/lib/seo";
import { serviceSchema } from "@/lib/schema";
import { APP_SIGNUP_HREF, BOOK_DEMO_HREF } from "@/lib/site";

const DESCRIPTION =
  "Deploy an emotionally intelligent AI voice receptionist integrated with your clinical EMR. Answer every call 24/7, handle insurance FAQs, and eliminate missed patient revenue.";

export const metadata: Metadata = buildMetadata({
  title: "AI Voice Receptionist for Private Practice Clinics",
  description: DESCRIPTION,
  path: "/ai-receptionist",
});

const AT_A_GLANCE = [
  "24/7 Full-Time ($1,500/mo) or Overflow ($1,000/mo) plans",
  "Free Patient Database Reactivation add-on included",
  "Direct cloud REST & bridge EMR/PMS integrations",
  "HIPAA compliant, BAA executed before launch",
  "Live in 14 business days",
];

const EMR_FEATURES = [
  { icon: RefreshCw, title: "Real-Time Schedule Sync", desc: "Zero double-bookings. The AI reads live practitioner and operatory availability." },
  { icon: CalendarClock, title: "Instant Rescheduling", desc: "Patients call after hours to adjust appointments, freeing up front-desk bandwidth." },
  { icon: Target, title: "Specialty & Insurance Routing", desc: "Routes distinct procedure durations, PPO insurance explanations, and clinician matching automatically." },
];

export default function AIReceptionistPage() {
  return (
    <>
      <JsonLd data={serviceSchema({ name: "AI Voice Receptionist", description: DESCRIPTION, path: "/ai-receptionist" })} />
      <PageHeader
        trail={[{ name: "AI Voice Receptionist", path: "/ai-receptionist" }]}
        eyebrow="AI Voice Receptionist"
        title={<>Emotionally Intelligent <span className="text-gradient">AI Voice Receptionists</span></>}
        actions={
          <>
            <Link href={BOOK_DEMO_HREF} className="btn btn--primary">Book a Free Demo &rarr;</Link>
            <a href={APP_SIGNUP_HREF} className="btn btn--ghost">Get Started Now</a>
          </>
        }
      >
        Stop losing patients to voicemail. Pyrexx AI deploys a warm, HIPAA-compliant voice agent that answers inbound calls, handles pricing and PPO insurance FAQs, and schedules appointments straight into your EMR within 14 business days.
      </PageHeader>

      <Section aria-labelledby="what-title">
        <div className="split">
          <div data-reveal>
            <h2 id="what-title">What is a Pyrexx AI Receptionist?</h2>
            <p className="lead">
              Pyrexx AI is an enterprise-grade AI voice agent custom-engineered across 11 private practice healthcare and wellness verticals—from MedSpas and Dentistry to Behavioral Health, Dermatology, Chiropractic, Physical Therapy, Orthodontics, Audiology, GLP-1 Weight Loss, and HRT.
            </p>
          </div>
          <div className="card" data-reveal>
            <h3 style={{ marginTop: 0 }}>At a glance</h3>
            <ul className="check-list">
              {AT_A_GLANCE.map((x) => (
                <li key={x}><CheckCircle2 className="icon" aria-hidden="true" />{x}</li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section alt aria-labelledby="emr-title">
        <div className="split">
          <div>
            <div data-reveal>
              <h2 id="emr-title">How does Pyrexx AI integrate with your EMR?</h2>
              <p className="lead">
                Unlike DIY AI builders that rely on fragile webhooks, Pyrexx AI configures direct API and bridge integrations to your existing Electronic Medical Record (EMR) or Practice Management System (PMS)—reading real-time availability and writing confirmed visits straight to your schedule.
              </p>
            </div>
            <div className="stack" style={{ marginTop: 18 }}>
              {EMR_FEATURES.map((f, i) => (
                <article key={f.title} className="card" data-reveal>
                  <IconTile icon={f.icon} tone={toneAt(i)} />
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </article>
              ))}
            </div>
          </div>
          <div className="card" data-reveal aria-label="Example call">
            <span className="tag tag--muted">Sample call</span>
            <div className="transcript" style={{ marginTop: 14 }}>
              <div className="bubble bubble--in" style={{ maxWidth: "90%" }}>&ldquo;Hi, do you take Delta Dental PPO for a new patient exam next Tuesday?&rdquo;</div>
              <div className="bubble bubble--out" style={{ maxWidth: "92%" }}>&ldquo;We file all PPO claims electronically on your behalf! Dr. Chen has 10:00 AM or 2:30 PM open next Tuesday—which works best?&rdquo;</div>
              <div className="sync-card" style={{ marginTop: 6 }}>
                <CheckCircle2 aria-hidden="true" />
                <div><b>Appointment synced to EMR</b></div>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section aria-labelledby="works-with">
        <SectionHead id="works-with" eyebrow="Integrations" title="Works with your scheduling stack" />
        <div className="grid grid--3">
          {Object.values(INTEGRATIONS).map((i, k) => (
            <Link key={i.slug} href={`/integrations/${i.slug}`} className="card" data-reveal>
              <IconTile icon={Link2} tone={toneAt(k)} />
              <h3>{i.emrName}</h3>
              <p>{i.category}</p>
            </Link>
          ))}
        </div>
      </Section>

      <CtaBand />
    </>
  );
}