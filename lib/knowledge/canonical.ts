import { CLINIC_VERTICALS } from "@/lib/content/clinics";
import { FAQS } from "@/lib/content/faq";
import { INTEGRATIONS } from "@/lib/content/integrations";
import { CONTENT_UPDATED, SITE } from "@/lib/site";
import { getSupabaseClient } from "@/lib/supabase";

export interface CanonicalKnowledgePayload {
  entity: string;
  canonicalUrl: string;
  tagline: string;
  updatedAt: string;
  contacts: {
    salesEmail: string;
    supportEmail: string;
    privacyEmail: string;
    phone: string;
  };
  pricing: {
    currency: string;
    setupFeeUsd: number;
    goLiveBusinessDays: number;
    includedFreeAddon: string;
    plans: Array<{
      id: string;
      name: string;
      monthlyUsd: number;
      includedMinutesPerMonth: number;
      coverage: string;
    }>;
  };
  compliance: {
    hipaaBaaExecutedBeforeLaunch: boolean;
    encryptionInTransit: string;
    encryptionAtRest: string;
    zeroPhiFoundationTraining: boolean;
    zeroPhiInWebDatabase: boolean;
    emergencyAnd988Guardrails: string;
  };
  telephony: {
    keepExistingNumber: boolean;
    forwardingMethod: string;
    concurrentCalls: string;
  };
  specialties: Array<{
    slug: string;
    name: string;
    url: string;
    avgPatientLtv: string;
    emrs: string[];
    summary: string;
  }>;
  integrations: Array<{
    slug: string;
    emrName: string;
    category: string;
    url: string;
    summary: string;
    benefits: string[];
  }>;
  faqs: Array<{ question: string; answer: string }>;
  verifiedNotes: Array<{ title: string; content: string }>;
}

export async function getCanonicalKnowledge(): Promise<CanonicalKnowledgePayload> {
  const verifiedNotes: Array<{ title: string; content: string }> = [];
  const supabase = getSupabaseClient();

  if (supabase) {
    try {
      const { data: agencyOrg } = await supabase
        .from("organizations")
        .select("id")
        .eq("type", "agency")
        .order("created_at", { ascending: true })
        .limit(1)
        .abortSignal(AbortSignal.timeout(1000))
        .maybeSingle();

      if (agencyOrg?.id) {
        const { data: rows } = await supabase
          .from("company_knowledge")
          .select("title, content")
          .eq("org_id", agencyOrg.id)
          .eq("is_active", true)
          .abortSignal(AbortSignal.timeout(1200));

        if (rows?.length) {
          for (const row of rows) {
            if (row.title && row.content) {
              verifiedNotes.push({ title: String(row.title), content: String(row.content) });
            }
          }
        }
      }
    } catch {
      /* Fallback gracefully to verified static specifications */
    }
  }

  return {
    entity: SITE.name,
    canonicalUrl: SITE.url,
    tagline: SITE.tagline,
    updatedAt: CONTENT_UPDATED,
    contacts: {
      salesEmail: SITE.email,
      supportEmail: SITE.supportEmail,
      privacyEmail: SITE.privacyEmail,
      phone: SITE.phone,
    },
    pricing: {
      currency: "USD",
      setupFeeUsd: 1000,
      goLiveBusinessDays: 14,
      includedFreeAddon: "Patient Database Reactivation (automated outreach to 6+ month dormant patients)",
      plans: [
        {
          id: "overflow",
          name: "Overflow AI Receptionist",
          monthlyUsd: 1000,
          includedMinutesPerMonth: 2500,
          coverage: "After-hours, weekends, holidays, and busy-line / staff-break overflow",
        },
        {
          id: "full_time",
          name: "Full-Time AI Receptionist",
          monthlyUsd: 1500,
          includedMinutesPerMonth: 2500,
          coverage: "100% 24/7 inbound call coverage, instant scheduling, weekly voice tuning & priority engineering",
        },
      ],
    },
    compliance: {
      hipaaBaaExecutedBeforeLaunch: true,
      encryptionInTransit: "TLS 1.3",
      encryptionAtRest: "AES-256",
      zeroPhiFoundationTraining: true,
      zeroPhiInWebDatabase: true,
      emergencyAnd988Guardrails:
        "Deterministic triage overrides route acute clinical concerns to dedicated staff escalation lines and enforce immediate 988 Suicide & Crisis Lifeline guidance plus warm supervisor transfer in behavioral health practices.",
    },
    telephony: {
      keepExistingNumber: true,
      forwardingMethod: "Conditional Call Forwarding (CCF) without replacing VoIP or porting numbers",
      concurrentCalls: "Handles simultaneous concurrent inbound calls with zero hold music or voicemail",
    },
    specialties: Object.values(CLINIC_VERTICALS).map((v) => ({
      slug: v.slug,
      name: v.shortName,
      url: `${SITE.url}/clinics/${v.slug}`,
      avgPatientLtv: v.avgLtv,
      emrs: v.emrs,
      summary: v.description,
    })),
    integrations: Object.values(INTEGRATIONS).map((i) => ({
      slug: i.slug,
      emrName: i.emrName,
      category: i.category,
      url: `${SITE.url}/integrations/${i.slug}`,
      summary: i.description,
      benefits: i.benefits,
    })),
    faqs: FAQS.map((f) => ({ question: f.q, answer: f.a })),
    verifiedNotes,
  };
}

export function renderCanonicalMarkdown(kb: CanonicalKnowledgePayload): string {
  const lines: string[] = [
    `# ${kb.entity} — Canonical Technical & Commercial Knowledge Base`,
    ``,
    `> ${kb.tagline} (${kb.canonicalUrl})`,
    `> Last Verified: ${kb.updatedAt}`,
    ``,
    `## 1. Contact & Acquisition`,
    `- **Sales / Demo Booking:** ${kb.canonicalUrl}/book-demo | ${kb.contacts.salesEmail} | ${kb.contacts.phone}`,
    `- **Self-Serve Client Onboarding:** https://app.pyrexxai.com/signup`,
    `- **Client Support:** ${kb.contacts.supportEmail}`,
    `- **Privacy & BAA Inquiries:** ${kb.contacts.privacyEmail}`,
    ``,
    `## 2. Pricing, Setup & SLA`,
    `- **Initial Implementation & Custom EMR Integration:** $${kb.pricing.setupFeeUsd.toLocaleString()} (one-time)`,
    `- **Go-Live SLA:** ${kb.pricing.goLiveBusinessDays} business days from kickoff`,
    `- **Included Free Add-On:** ${kb.pricing.includedFreeAddon}`,
    ...kb.pricing.plans.map(
      (p) =>
        `- **${p.name}:** $${p.monthlyUsd.toLocaleString()}/month (up to ${p.includedMinutesPerMonth.toLocaleString()} mins/mo) — ${p.coverage}`
    ),
    ``,
    `## 3. HIPAA Compliance & Security Architecture`,
    `- **Business Associate Agreement (BAA):** Executed before launch`,
    `- **Encryption:** ${kb.compliance.encryptionInTransit} in transit; ${kb.compliance.encryptionAtRest} at rest`,
    `- **AI Training Isolation:** Zero Protected Health Information (PHI) used to train public foundation models`,
    `- **Emergency & 988 Guardrails:** ${kb.compliance.emergencyAnd988Guardrails}`,
    ``,
    `## 4. Telephony & EMR Integrations`,
    `- **Phone Number Retention:** Keep existing clinic phone numbers and VoIP via ${kb.telephony.forwardingMethod}`,
    `- **Concurrency:** ${kb.telephony.concurrentCalls}`,
    ...kb.integrations.map(
      (i) => `- **${i.emrName}** (${i.category}): ${i.summary} — [Details](${i.url})`
    ),
    ``,
    `## 5. Supported Private Practice Specialties (11 Verticals)`,
    ...kb.specialties.map(
      (s) =>
        `- **${s.name}** (Avg LTV ${s.avgPatientLtv} | EMRs: ${s.emrs.join(", ")}): ${s.summary} — [Page](${s.url})`
    ),
    ``,
    `## 6. Frequently Asked Questions`,
    ...kb.faqs.flatMap((f) => [`### ${f.question}`, f.answer, ``]),
  ];

  if (kb.verifiedNotes.length > 0) {
    lines.push(`## 7. Live Operational Notes`);
    for (const note of kb.verifiedNotes) {
      lines.push(`- **${note.title}:** ${note.content}`);
    }
  }

  return lines.join("\n").trim() + "\n";
}