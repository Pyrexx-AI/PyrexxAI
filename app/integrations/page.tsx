import Link from "next/link";
import { ArrowRight, Link2 } from "lucide-react";
import type { Metadata } from "next";
import CtaBand from "@/components/ui/CtaBand";
import IconTile, { toneAt } from "@/components/ui/IconTile";
import JsonLd from "@/components/ui/JsonLd";
import PageHeader from "@/components/ui/PageHeader";
import { Section, SectionHead } from "@/components/ui/Section";
import { INTEGRATIONS } from "@/lib/content/integrations";
import { collectionPageSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { APP_SIGNUP_HREF, BOOK_DEMO_HREF } from "@/lib/site";

const DESCRIPTION =
  "Explore Pyrexx AI integrations across private practice healthcare & wellness EMRs and PMS platforms: Jane App, Boulevard, Mindbody, Open Dental, Dentrix, SimplePractice, ChiroTouch, DrChrono, and AthenaHealth.";

export const metadata: Metadata = buildMetadata({
  title: "EMR & Clinic Vertical Integrations",
  description: DESCRIPTION,
  path: "/integrations",
});

export default function IntegrationsIndexPage() {
  const list = Object.values(INTEGRATIONS);

  return (
    <>
      <JsonLd
        data={collectionPageSchema({
          name: "Pyrexx AI EMR & Clinic Vertical Integrations",
          description: DESCRIPTION,
          path: "/integrations",
          items: list.map((i) => ({ name: i.name, path: `/integrations/${i.slug}` })),
        })}
      />

      <PageHeader
        trail={[{ name: "Integrations", path: "/integrations" }]}
        eyebrow="EMR, EHR & Practice Management"
        title={
          <>
            Built to Connect With <span className="text-gradient">Your Practice Stack.</span>
          </>
        }
        actions={
          <>
            <Link href={BOOK_DEMO_HREF} className="btn btn--primary">
              Request Integration Audit &rarr;
            </Link>
            <a href={APP_SIGNUP_HREF} className="btn btn--ghost">
              Start Self-Serve Setup
            </a>
          </>
        }
      >
        We support cloud REST APIs, on-premise dental/medical bridges, and bespoke scheduling integrations—live within 14 business days. Don&apos;t see your EMR below? We build custom connectors during onboarding.
      </PageHeader>

      <Section aria-labelledby="integrations-grid-title">
        <SectionHead
          id="integrations-grid-title"
          eyebrow="Supported Platforms"
          title="Select your EMR or clinic specialty"
        />
        <div className="grid grid--2">
          {list.map((item, i) => (
            <Link key={item.slug} href={`/integrations/${item.slug}`} className="card" data-reveal>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <IconTile icon={Link2} tone={toneAt(i)} />
                <span className="tag tag--muted">{item.category}</span>
              </div>
              <h3 style={{ marginTop: 14 }}>{item.emrName}</h3>
              <p>{item.description}</p>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  marginTop: 14,
                  fontSize: 13,
                  fontWeight: 600,
                  color: "var(--brand-ink)",
                }}
              >
                Explore {item.emrName} Setup <ArrowRight className="icon" style={{ width: 14, height: 14 }} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </Section>

      <CtaBand />
    </>
  );
}