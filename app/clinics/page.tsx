import Link from "next/link";
import { ArrowRight, Stethoscope } from "lucide-react";
import type { Metadata } from "next";
import CtaBand from "@/components/ui/CtaBand";
import IconTile, { toneAt } from "@/components/ui/IconTile";
import JsonLd from "@/components/ui/JsonLd";
import PageHeader from "@/components/ui/PageHeader";
import { Section, SectionHead } from "@/components/ui/Section";
import { CLINIC_VERTICALS } from "@/lib/content/clinics";
import { collectionPageSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { APP_SIGNUP_HREF, BOOK_DEMO_HREF } from "@/lib/site";

const DESCRIPTION =
  "Explore HIPAA-compliant AI voice receptionists built for all 11 private practice healthcare & wellness specialties: MedSpas, Dental, Cosmetic Dentistry, Orthodontics, Dermatology, Chiropractic, Physical Therapy, Behavioral Health, Audiology, GLP-1 Weight Loss, and HRT.";

export const metadata: Metadata = buildMetadata({
  title: "Specialty Clinics: AI Receptionists for Private Healthcare",
  description: DESCRIPTION,
  path: "/clinics",
});

export default function ClinicsIndexPage() {
  const list = Object.values(CLINIC_VERTICALS);

  return (
    <>
      <JsonLd
        data={collectionPageSchema({
          name: "Pyrexx AI Healthcare & Wellness Specialties",
          description: DESCRIPTION,
          path: "/clinics",
          items: list.map((c) => ({ name: c.name, path: `/clinics/${c.slug}` })),
        })}
      />

      <PageHeader
        trail={[{ name: "Specialty Clinics", path: "/clinics" }]}
        eyebrow="11 Private Practice Verticals"
        title={
          <>
            Tailored Voice AI for <span className="text-gradient">Every Private Practice.</span>
          </>
        }
        actions={
          <>
            <Link href={BOOK_DEMO_HREF} className="btn btn--primary">
              Book a Free Demo &rarr;
            </Link>
            <a href={APP_SIGNUP_HREF} className="btn btn--ghost">
              Start Self-Serve Setup
            </a>
          </>
        }
      >
        Each specialty has distinct insurance rules, consultation lengths, and safety guardrails. Explore how Pyrexx AI is calibrated for your exact practice—live in 14 business days.
      </PageHeader>

      <Section>
        <SectionHead
          eyebrow="Select Your Specialty"
          title="Built for high-touch healthcare & wellness"
        />
        <div className="grid grid--3">
          {list.map((c, i) => (
            <Link
              key={c.slug}
              href={`/clinics/${c.slug}`}
              className="card"
              style={{ display: "flex", flexDirection: "column", gap: 10 }}
              data-reveal
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <IconTile icon={Stethoscope} tone={toneAt(i)} />
                <span className="tag tag--muted">Avg LTV {c.avgLtv}</span>
              </div>
              <h3 style={{ marginTop: 4 }}>{c.shortName}</h3>
              <p style={{ margin: 0 }}>{c.description}</p>
              <span
                style={{
                  marginTop: "auto",
                  paddingTop: 10,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 13,
                  fontWeight: 600,
                  color: "var(--brand-ink)",
                }}
              >
                Explore {c.shortName} Setup <ArrowRight className="icon" style={{ width: 14, height: 14 }} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </Section>

      <CtaBand />
    </>
  );
}