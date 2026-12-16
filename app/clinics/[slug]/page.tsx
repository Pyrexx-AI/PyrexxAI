import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertCircle, CheckCircle2, Mic, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import CtaBand from "@/components/ui/CtaBand";
import IconTile, { toneAt } from "@/components/ui/IconTile";
import JsonLd from "@/components/ui/JsonLd";
import PageHeader from "@/components/ui/PageHeader";
import { Section, SectionHead } from "@/components/ui/Section";
import { CLINIC_VERTICALS, CLINIC_VERTICAL_SLUGS } from "@/lib/content/clinics";
import { faqSchema, serviceSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { APP_SIGNUP_HREF, BOOK_DEMO_HREF } from "@/lib/site";

type Props = { params: { slug: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return CLINIC_VERTICAL_SLUGS.map((slug) => ({ slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const data = CLINIC_VERTICALS[params.slug];
  if (!data) return {};
  return buildMetadata({
    title: data.name,
    description: data.description,
    path: `/clinics/${data.slug}`,
  });
}

export default function ClinicVerticalPage({ params }: Props) {
  const data = CLINIC_VERTICALS[params.slug];
  if (!data) notFound();

  return (
    <>
      <JsonLd
        data={[
          serviceSchema({
            name: data.name,
            description: data.description,
            path: `/clinics/${data.slug}`,
          }),
          faqSchema(data.faqs),
        ]}
      />

      <PageHeader
        trail={[
          { name: "Specialty Clinics", path: "/clinics" },
          { name: data.shortName, path: `/clinics/${data.slug}` },
        ]}
        eyebrow={`${data.shortName} · Avg Patient LTV ${data.avgLtv}`}
        title={data.headline}
        actions={
          <>
            <Link href={`/demo/${data.demoSlug}`} className="btn btn--primary">
              <Mic className="icon" style={{ width: 15, height: 15 }} aria-hidden="true" /> Audition {data.shortName} AI Live
            </Link>
            <Link href={BOOK_DEMO_HREF} className="btn btn--ghost">
              Book 15-Min Discovery Call
            </Link>
            <a href={APP_SIGNUP_HREF} className="btn btn--ghost">
              Get Started Now
            </a>
          </>
        }
      >
        {data.description}
      </PageHeader>

      <Section>
        <div className="grid grid--2">
          <article className="card" data-reveal>
            <h2 style={{ fontSize: 20, marginBottom: 12 }}>Why {data.shortName} Lose Revenue on Phones</h2>
            <ul className="check-list">
              {data.painPoints.map((p) => (
                <li key={p} style={{ alignItems: "flex-start" }}>
                  <AlertCircle className="icon" style={{ color: "var(--amber-ink)", marginTop: 2 }} aria-hidden="true" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="card" data-reveal>
            <IconTile icon={ShieldCheck} tone="green" />
            <h3 style={{ marginTop: 12 }}>Supported EMRs &amp; Launch Guarantee</h3>
            <p style={{ marginBottom: 14 }}>
              Compatible with <strong>{data.emrs.join(", ")}</strong> (plus custom systems built during onboarding). Live in <strong>14 business days</strong> with an executed HIPAA Business Associate Agreement.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {data.emrs.map((e) => (
                <span key={e} className="tag tag--muted">{e}</span>
              ))}
            </div>
          </article>
        </div>

        <div className="grid grid--3" style={{ marginTop: 14 }}>
          {data.workflows.map((w, i) => (
            <article key={w.title} className="card" data-reveal>
              <IconTile icon={CheckCircle2} tone={toneAt(i)} />
              <h3>{w.title}</h3>
              <p>{w.desc}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section alt narrow aria-labelledby="vertical-faq-title">
        <SectionHead id="vertical-faq-title" eyebrow="Specialty FAQ" title={`${data.shortName} Questions`} />
        <div className="faq">
          {data.faqs.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </Section>

      <CtaBand />
    </>
  );
}