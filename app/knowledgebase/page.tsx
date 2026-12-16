import Link from "next/link";
import { CheckCircle2, Code2, FileText, Plus, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import CtaBand from "@/components/ui/CtaBand";
import IconTile from "@/components/ui/IconTile";
import JsonLd from "@/components/ui/JsonLd";
import PageHeader from "@/components/ui/PageHeader";
import { Section, SectionHead } from "@/components/ui/Section";
import { getCanonicalKnowledge } from "@/lib/knowledge/canonical";
import { faqSchema, webPageSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { APP_SIGNUP_HREF, BOOK_DEMO_HREF, CONTENT_UPDATED } from "@/lib/site";

export const revalidate = 300;

const DESCRIPTION =
  "Canonical, machine-verified specification for Pyrexx AI: pricing ($1,000 setup + $1,000/mo Overflow or $1,500/mo Full-Time), 14-business-day SLA, HIPAA BAA compliance, 11 healthcare specialties, and EMR integrations.";

export const metadata: Metadata = buildMetadata({
  title: "Canonical Knowledge Base & Technical Reference",
  description: DESCRIPTION,
  path: "/knowledgebase",
});

export default async function KnowledgeBasePage() {
  const kb = await getCanonicalKnowledge();

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({
            name: "Pyrexx AI Canonical Knowledge Base",
            description: DESCRIPTION,
            path: "/knowledgebase",
            dateModified: CONTENT_UPDATED,
          }),
          faqSchema(kb.faqs.map((f) => ({ q: f.question, a: f.answer }))),
        ]}
      />

      <PageHeader
        trail={[{ name: "Knowledge Base", path: "/knowledgebase" }]}
        eyebrow="Canonical Source of Truth · Updated Nov 2026"
        title={
          <>
            Pyrexx AI <span className="text-gradient">Canonical Knowledge Base</span>
          </>
        }
        actions={
          <>
            <a href="/api/knowledgebase?format=md" className="btn btn--primary">
              <FileText className="icon" style={{ width: 15, height: 15 }} aria-hidden="true" /> Markdown Feed (.md)
            </a>
            <a href="/api/knowledgebase?format=json" className="btn btn--ghost">
              <Code2 className="icon" style={{ width: 15, height: 15 }} aria-hidden="true" /> Structured JSON
            </a>
            <Link href={BOOK_DEMO_HREF} className="btn btn--ghost">
              Book Discovery Call
            </Link>
          </>
        }
      >
        Verified pricing, deployment timelines, HIPAA compliance commitments, supported EMR workflows, and specialty guardrails for Pyrexx AI.
      </PageHeader>

      <Section aria-labelledby="kb-commercial">
        <SectionHead
          id="kb-commercial"
          eyebrow="Commercial Terms"
          title="Standard Plans, Setup & SLA"
          center={false}
        />
        <div className="table-card table-card--stack">
          <table>
            <thead>
              <tr>
                <th scope="col">Plan / Item</th>
                <th scope="col">Price</th>
                <th scope="col">Scope &amp; Guarantee</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Initial Implementation &amp; Custom EMR Setup</td>
                <td data-label="Price">${kb.pricing.setupFeeUsd.toLocaleString()} one-time</td>
                <td data-label="Scope & Guarantee">Live in {kb.pricing.goLiveBusinessDays} business days from kickoff</td>
              </tr>
              {kb.pricing.plans.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td data-label="Price">${p.monthlyUsd.toLocaleString()}/month</td>
                  <td data-label="Scope & Guarantee">
                    {p.coverage} (up to {p.includedMinutesPerMonth.toLocaleString()} mins/mo)
                  </td>
                </tr>
              ))}
              <tr>
                <td>Patient Database Reactivation</td>
                <td data-label="Price">Included Free ($0)</td>
                <td data-label="Scope & Guarantee">{kb.pricing.includedFreeAddon}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section alt aria-labelledby="kb-security">
        <div className="grid grid--2">
          <article className="card">
            <IconTile icon={ShieldCheck} tone="green" />
            <h2 id="kb-security" style={{ fontSize: 20, marginTop: 12 }}>
              HIPAA &amp; Data Protection Architecture
            </h2>
            <ul className="check-list">
              <li>
                <CheckCircle2 className="icon" aria-hidden="true" />
                <span>Business Associate Agreement (BAA) executed before launch</span>
              </li>
              <li>
                <CheckCircle2 className="icon" aria-hidden="true" />
                <span>
                  Encryption: {kb.compliance.encryptionInTransit} in transit, {kb.compliance.encryptionAtRest} at rest
                </span>
              </li>
              <li>
                <CheckCircle2 className="icon" aria-hidden="true" />
                <span>Zero PHI used to train public AI foundation models</span>
              </li>
              <li>
                <CheckCircle2 className="icon" aria-hidden="true" />
                <span>{kb.compliance.emergencyAnd988Guardrails}</span>
              </li>
            </ul>
          </article>

          <article className="card">
            <h3 style={{ marginTop: 0 }}>Telephony &amp; Number Retention</h3>
            <p>{kb.telephony.forwardingMethod}.</p>
            <p>{kb.telephony.concurrentCalls}.</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
              <a href={APP_SIGNUP_HREF} className="btn btn--primary">
                Start Self-Serve Setup &rarr;
              </a>
              <Link href="/pricing" className="btn btn--ghost">
                Compare Plans
              </Link>
            </div>
          </article>
        </div>
      </Section>

      <Section aria-labelledby="kb-verticals">
        <SectionHead
          id="kb-verticals"
          eyebrow="Coverage Matrix"
          title="11 Healthcare Specialties & 8 Core EMR Hubs"
          center={false}
        />
        <div className="grid grid--2">
          <div className="card">
            <h3 style={{ marginTop: 0 }}>Specialty Clinics</h3>
            <ul className="check-list">
              {kb.specialties.map((s) => (
                <li key={s.slug}>
                  <CheckCircle2 className="icon" aria-hidden="true" />
                  <Link href={`/clinics/${s.slug}`} className="link-btn">
                    {s.name}
                  </Link>
                  <span style={{ color: "var(--muted)", fontSize: 12.5, marginLeft: "auto" }}>
                    LTV {s.avgPatientLtv}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>EMR &amp; Practice Stack Guides</h3>
            <ul className="check-list">
              {kb.integrations.map((i) => (
                <li key={i.slug}>
                  <CheckCircle2 className="icon" aria-hidden="true" />
                  <Link href={`/integrations/${i.slug}`} className="link-btn">
                    {i.emrName}
                  </Link>
                  <span style={{ color: "var(--muted)", fontSize: 12.5, marginLeft: "auto" }}>
                    {i.category}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section alt narrow aria-labelledby="kb-faqs">
        <SectionHead id="kb-faqs" eyebrow="Reference FAQ" title="Verified Questions & Answers" center={false} />
        <div className="faq">
          {kb.faqs.map((f) => (
            <details key={f.question}>
              <summary>
                {f.question}
                <Plus className="icon" aria-hidden="true" />
              </summary>
              <p>{f.answer}</p>
            </details>
          ))}
        </div>
      </Section>

      <CtaBand />
    </>
  );
}