export interface SpecialtyVaultPreview {
  demoSlug: string;
  clinicSlug: string;
  label: string;
  scriptTitle: string;
  scriptText: string;
  avgPatientValue: string;
}

export const SPECIALTY_VAULT_MAP: Record<string, SpecialtyVaultPreview> = {
  "MedSpa / Aesthetics": {
    demoSlug: "luxe-medspa",
    clinicSlug: "medspas",
    label: "MedSpa & Aesthetics",
    scriptTitle: "Price-Shopper Botox / Filler Pivot",
    scriptText:
      '"Dermal fillers start at $650/syringe and neurotoxin units are customized to your facial anatomy—we always include a tailored assessment first. Dr. Jenkins has Thursday at 2:00 PM open; shall I reserve that consult for you?"',
    avgPatientValue: "$2,500–$8,000+",
  },
  "Dental Clinic": {
    demoSlug: "bright-dental",
    clinicSlug: "dental",
    label: "Dental Practice",
    scriptTitle: "Out-of-Network PPO Reframe",
    scriptText:
      '"We welcome Delta Dental and Cigna PPO patients and file all electronic insurance claims directly on your behalf as an unrestricted provider. Dr. Chen has a new-patient exam opening Tuesday at 9:30 AM—would mornings or afternoons work better?"',
    avgPatientValue: "$3,000–$7,500+",
  },
  "Cosmetic Dentistry": {
    demoSlug: "bright-dental",
    clinicSlug: "cosmetic-dentistry",
    label: "Cosmetic Dentistry",
    scriptTitle: "High-Ticket Veneer & Implant Qualifier",
    scriptText:
      '"Porcelain veneers and implant options are tailored after a 3D scan, and 0% APR 12-month financing is available. Would you like to claim Dr. Patel\'s complimentary smile consult slot Thursday at 3:00 PM?"',
    avgPatientValue: "$5,000–$25,000+",
  },
  "Orthodontics & Clear Aligners": {
    demoSlug: "bright-dental",
    clinicSlug: "orthodontics",
    label: "Orthodontics",
    scriptTitle: "After-School Parent Capture Script",
    scriptText:
      '"Our clear aligner and teen braces consults include a complimentary 3D iTero digital scan with zero goopy impressions. We hold after-school consult blocks—Wednesday at 4:30 PM is open. Should I lock that in for you?"',
    avgPatientValue: "$5,500–$8,500",
  },
  Dermatology: {
    demoSlug: "harbor-dermatology",
    clinicSlug: "dermatology",
    label: "Dermatology",
    scriptTitle: "Priority Lesion vs. Cosmetic Triage",
    scriptText:
      '"I\'ll mark your changing skin spot as a priority diagnostic exam rather than a routine cosmetic visit. Dr. Alvarez has an opening Monday at 8:45 AM—let\'s get your coverage verified and hold that slot."',
    avgPatientValue: "$2,500–$6,000",
  },
  Chiropractic: {
    demoSlug: "apex-chiropractic",
    clinicSlug: "chiropractic",
    label: "Chiropractic",
    scriptTitle: "Same-Day Acute Pain Capture",
    scriptText:
      '"When your lower back locks up, waiting a week isn\'t an option. We hold dedicated acute evaluation slots every day—Dr. Miller can see you today at 1:15 PM. Should I put your name on that block?"',
    avgPatientValue: "$1,800–$4,500",
  },
  "Physical Therapy & Sports Rehab": {
    demoSlug: "kinetic-pt",
    clinicSlug: "physical-therapy",
    label: "Physical Therapy & Rehab",
    scriptTitle: "Direct-Access Evaluation Script",
    scriptText:
      '"In most cases, direct-access rules allow us to start your 60-minute Doctor of Physical Therapy evaluation right away without waiting weeks for a separate script. Tomorrow at 10:00 AM is available—shall I reserve it?"',
    avgPatientValue: "$2,200–$5,000",
  },
  "Therapy & Behavioral Health": {
    demoSlug: "oaktree-counseling",
    clinicSlug: "behavioral-health",
    label: "Behavioral Health",
    scriptTitle: "Clinician Panel + Modality Match (988 Safe)",
    scriptText:
      '"Mark Vance, LCSW is in-network with Aetna, specializes in anxiety and EMDR, and currently has Wednesday at 5:00 PM open for adult intake. Would you prefer in-person or HIPAA-secure telehealth?"',
    avgPatientValue: "$3,500–$6,000+",
  },
  "Audiology & Hearing Aid": {
    demoSlug: "clarity-audiology",
    clinicSlug: "audiology",
    label: "Audiology",
    scriptTitle: "Warm Caregiver & Diagnostic Consult",
    scriptText:
      '"We\'ll never rush your father\'s appointment. Dr. Brooks sets aside a full diagnostic window Wednesday at 10:00 AM so you and your father have plenty of time to review results together. Does that morning work?"',
    avgPatientValue: "$4,500–$7,500",
  },
  "Medical Weight Loss (GLP-1)": {
    demoSlug: "vitality-glp1",
    clinicSlug: "medical-weight-loss",
    label: "GLP-1 Weight Loss",
    scriptTitle: "Ad-Lead Speed-to-Consult Pivot",
    scriptText:
      '"Our physician-led Semaglutide and Tirzepatide memberships include metabolic lab review and weekly provider oversight. We can order your baseline panel right at visit #1—tomorrow at 1:00 PM is open. Shall I reserve it?"',
    avgPatientValue: "$3,500–$9,000+",
  },
  "Hormone Replacement Therapy (HRT)": {
    demoSlug: "prime-hrt",
    clinicSlug: "hormone-therapy",
    label: "HRT & Longevity",
    scriptTitle: "Morning Fasting Lab Pairing",
    scriptText:
      '"To get accurate hormone baselines, we pair an early fasting morning blood draw with your follow-up clinician review. We have an 8:15 AM fasting slot open tomorrow—would you like me to lock that in?"',
    avgPatientValue: "$3,500–$9,500+",
  },
};

const DEFAULT_VAULT_PREVIEW: SpecialtyVaultPreview = SPECIALTY_VAULT_MAP["MedSpa / Aesthetics"];

export function getSpecialtyVaultPreview(specialty?: string): SpecialtyVaultPreview {
  if (!specialty) return DEFAULT_VAULT_PREVIEW;
  return SPECIALTY_VAULT_MAP[specialty] || DEFAULT_VAULT_PREVIEW;
}

export const VAULT_CORE_SCRIPTS = [
  {
    title: "Script 1: The Price-Shopper Pivot (Stop Quoting Flat Fees & Losing Bookings)",
    body: '"[Treatment] ranges from [Low] to [High] depending on your clinical goals, which is why our providers customize a plan during a brief assessment. [Provider] has [Day] at [Time] open—would you like me to hold that slot while we verify any coverage?"',
  },
  {
    title: "Script 2: The Out-of-Network PPO Reframe (Turn Insurance Objections Into Exams)",
    body: '"Great news—while we are an unrestricted provider, we file all PPO claims electronically on your behalf so your benefits still apply cleanly. [Provider] has [Day] at [Time] open for a new-patient exam; does morning or afternoon suit you best?"',
  },
  {
    title: "Script 3: The Acute / Urgent Same-Day Slot Hold",
    body: '"When you\'re dealing with acute pain, you shouldn\'t wait until next week. We reserve urgent same-day blocks daily—I can fit you in today at [Time]. What is the best mobile number for your intake confirmation?"',
  },
  {
    title: "Script 4: The 60-Second Missed-Call SMS Rescue",
    body: '"Hi [First Name], sorry we missed your call at [Clinic Name]—our front desk was assisting a patient in person. Would you like a link to grab our next open consult time, or prefer we call you right back?"',
  },
  {
    title: "Script 5: The 6-Month Dormant Patient Reactivation Text (Included Free on Pyrexx AI)",
    body: '"Hi [First Name], it\'s [Clinic Name]. It\'s been about 6 months since your last visit and we had two priority openings open up this Thursday afternoon. Want me to hold one for you before we release them?"',
  },
  {
    title: "Script 6: The Behavioral Health Match & Deterministic Safety Handoff",
    body: '"[Clinician] is in-network with [Carrier], specializes in [Modality], and has [Day/Time] open. (Note: Any mention of acute self-harm immediately bypasses booking, provides 988 Lifeline guidance, and warm-transfers to an on-call clinical supervisor.)"',
  },
] as const;

export const VAULT_SCORECARD = [
  "1. Check your phone logs from last week: How many calls rang past 4 rings between 11:30 AM–1:30 PM or after 5:00 PM?",
  "2. Multiply missed calls/week x 4.3 x your average patient LTV ($2,500–$8,500+). That is your monthly revenue leak.",
  "3. Audit Monday 8:00–10:30 AM: Are callers hitting hold music or busy signals when check-ins spike?",
  "4. Call your own clinic after 5:15 PM tonight: How fast can a new patient actually book an appointment without waiting for tomorrow?",
  "5. Check dormant patients (6+ months overdue): How many cleanings, follow-ups, or touch-ups are sitting unbooked in your EMR?",
] as const;

export const VAULT_HIPAA_AUDIT = [
  "Executed Business Associate Agreement (BAA) signed with EVERY voice, telephony, and transcription vendor.",
  "Zero-PHI foundation-model training guarantee (caller audio and transcripts never train public LLMs).",
  "Voicemail-to-email disabled on non-encrypted shared staff inboxes.",
  "TLS 1.3 encryption in transit and AES-256 encryption at rest on stored clinical audio.",
  "Dedicated non-looping escalation line for clinical emergencies (never forwards back to the main AI number).",
  "Deterministic 988 Suicide & Crisis Lifeline routing override for behavioral health practices.",
  "Compliant two-party call recording disclosure configured at call start where required by state law.",
] as const;

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function buildVaultWelcomeEmailText(params: {
  name: string;
  clinicName: string;
  specialty: string;
}): string {
  const firstName = params.name.trim().split(/\s+/)[0] || "there";
  const preview = getSpecialtyVaultPreview(params.specialty);
  const demoUrl = `https://pyrexxai.com/demo/${preview.demoSlug}`;

  return [
    `Hi ${firstName},`,
    ``,
    `Welcome to The Open Line from Pyrexx AI. Below is The Clinic Owner's 5-Minute Call-Capture Vault tailored for ${params.clinicName} (${preview.label}).`,
    `Read time: 5 minutes. Hand Section 1 to your front desk before tomorrow's first ring.`,
    ``,
    `--------------------------------------------------`,
    `QUICK WIN #1 (${preview.scriptTitle.toUpperCase()})`,
    `--------------------------------------------------`,
    preview.scriptText,
    ``,
    `--------------------------------------------------`,
    `ALL 6 COPY-PASTE CLINIC CALL & SMS SCRIPTS`,
    `--------------------------------------------------`,
    ...VAULT_CORE_SCRIPTS.map((s) => `${s.title}\n${s.body}\n`),
    `--------------------------------------------------`,
    `THE 2-MINUTE CLINIC CALL-LEAK SCORECARD`,
    `--------------------------------------------------`,
    ...VAULT_SCORECARD,
    ``,
    `**The takeaway for ${params.clinicName}: Scripts only convert calls someone actually picks up—which is why fixing the 32% to 37% of calls hitting voicemail during lunch, check-outs, and after 5:00 PM is step two.**`,
    ``,
    `--------------------------------------------------`,
    `THE 7-POINT HIPAA PHONE & VOICEMAIL AUDIT`,
    `--------------------------------------------------`,
    ...VAULT_HIPAA_AUDIT.map((item, idx) => `${idx + 1}. ${item}`),
    ``,
    `--------------------------------------------------`,
    `YOUR 60-SECOND NEXT STEP`,
    `--------------------------------------------------`,
    `1. Hand Section 1 to your front desk today.`,
    `2. Hear a ${preview.label} AI Receptionist handle these exact scripts live in your browser (no signup required):`,
    `   ${demoUrl}`,
    `3. See how our Live Call & Intent Analytics dashboard tracks every caller intent: https://pyrexxai.com/dashboard`,
    `4. Want to keep your existing clinic phone number and go live in 14 business days with a signed HIPAA BAA?`,
    `   Book a 15-min Missed-Call Audit: https://pyrexxai.com/book-demo`,
    `   (Overflow: $1,000/mo | Full-Time 24/7: $1,500/mo + $1,000 setup · Database Reactivation included free)`,
    ``,
    `Talk tomorrow,`,
    `The Pyrexx AI Team`,
    `https://pyrexxai.com`,
  ].join("\n");
}

export function buildVaultWelcomeEmailHtml(params: {
  name: string;
  clinicName: string;
  specialty: string;
}): string {
  const firstName = escapeHtml(params.name.trim().split(/\s+/)[0] || "there");
  const clinic = escapeHtml(params.clinicName);
  const preview = getSpecialtyVaultPreview(params.specialty);
  const demoUrl = `https://pyrexxai.com/demo/${preview.demoSlug}`;

  return `
<!DOCTYPE html>
<html lang="en">
  <head><meta charset="utf-8" /></head>
  <body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;background:#ffffff;color:#0b1220;margin:0;padding:24px;line-height:1.65;">
    <div style="max-width:600px;margin:0 auto;font-size:15px;">
      <p style="margin:0 0 14px;">Hi ${firstName},</p>
      <p style="margin:0 0 14px;">
        Welcome to <strong>The Open Line</strong> from Pyrexx AI. Below is <strong>The Clinic Owner&apos;s 5-Minute Call-Capture Vault</strong> tailored for <strong>${clinic}</strong> (${escapeHtml(preview.label)}).
        <em>Read time: 5 minutes. Hand Section 1 to your front desk before tomorrow&apos;s first ring.</em>
      </p>

      <div style="background:#eef3ff;border-left:3px solid #2563eb;padding:14px 16px;border-radius:8px;margin:18px 0;">
        <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#2563eb;margin-bottom:4px;">
          Quick Win #1 &middot; ${escapeHtml(preview.scriptTitle)}
        </div>
        <p style="margin:0;font-size:14.5px;color:#0b1220;">${escapeHtml(preview.scriptText)}</p>
      </div>

      <h3 style="font-size:16px;margin:24px 0 10px;">All 6 Copy-Paste Front-Desk Scripts</h3>
      ${VAULT_CORE_SCRIPTS.map(
        (s) =>
          `<p style="margin:0 0 12px;"><strong>${escapeHtml(s.title)}</strong><br/><span style="color:#475569;">${escapeHtml(s.body)}</span></p>`
      ).join("")}

      <h3 style="font-size:16px;margin:24px 0 10px;">The 2-Minute Clinic Call-Leak Scorecard</h3>
      <ol style="margin:0 0 16px;padding-left:20px;color:#334155;">
        ${VAULT_SCORECARD.map((q) => `<li style="margin-bottom:6px;">${escapeHtml(q)}</li>`).join("")}
      </ol>

      <p style="margin:18px 0;font-weight:700;color:#0b1220;">
        The takeaway for ${clinic}: Scripts only convert calls someone actually picks up&mdash;which is why fixing the 32% to 37% of calls hitting voicemail during check-outs, lunch, and after 5:00 PM is step two.
      </p>

      <h3 style="font-size:16px;margin:24px 0 10px;">The 7-Point HIPAA Phone &amp; Voicemail Audit</h3>
      <ol style="margin:0 0 22px;padding-left:20px;color:#334155;">
        ${VAULT_HIPAA_AUDIT.map((item) => `<li style="margin-bottom:6px;">${escapeHtml(item)}</li>`).join("")}
      </ol>

      <div style="background:#f7f9fd;border:1px solid #e7ebf3;border-radius:12px;padding:18px;margin:24px 0;">
        <p style="margin:0 0 10px;font-weight:700;">Your 60-Second Next Step:</p>
        <p style="margin:0 0 14px;font-size:14px;color:#475569;">
          Hear a <strong>${escapeHtml(preview.label)}</strong> AI Receptionist handle these exact scripts live in your browser right now (no signup required):
        </p>
        <p style="margin:0 0 12px;">
          <a href="${demoUrl}" style="display:inline-block;background:#2563eb;color:#ffffff;font-weight:600;font-size:14px;padding:10px 20px;border-radius:99px;text-decoration:none;">
            Hear ${escapeHtml(preview.label)} AI Live &rarr;
          </a>
        </p>
        <p style="margin:0;font-size:13px;color:#5b6577;">
          Inspect our <a href="https://pyrexxai.com/dashboard" style="color:#2563eb;font-weight:600;">Live Call &amp; Intent Analytics</a>, or
          <a href="https://pyrexxai.com/book-demo" style="color:#2563eb;font-weight:600;">book a 15-min Missed-Call Audit</a> (Overflow $1,000/mo or Full-Time $1,500/mo + $1,000 setup &middot; Database Reactivation free &middot; HIPAA BAA signed before launch).
        </p>
      </div>

      <p style="margin:20px 0 0;font-size:13px;color:#5b6577;">
        Talk tomorrow,<br/>
        <strong>The Pyrexx AI Team</strong> &middot; <a href="https://pyrexxai.com" style="color:#2563eb;">pyrexxai.com</a><br/>
        You&apos;re receiving this because you unlocked The Clinic Owner&apos;s 5-Minute Call-Capture Vault &amp; our 60-second daily clinic brief.
      </p>
    </div>
  </body>
</html>
  `.trim();
}

export function buildRecoveryEmailContent(resumeUrl: string): {
  subject: string;
  text: string;
  html: string;
} {
  const subject = "You left your 6 clinic call scripts behind";
  const text = [
    "Hi there,",
    "",
    "You started grabbing The Clinic Owner's 5-Minute Call-Capture Vault on Pyrexx AI, but didn't pick your clinic specialty so we could tailor your price-shopper and PPO scripts.",
    "",
    "**Take 10 seconds to finish here and we'll send your specialty scripts, 2-minute call-leak scorecard, and HIPAA audit immediately:**",
    resumeUrl,
    "",
    "Talk soon,",
    "Pyrexx AI Team",
    "https://pyrexxai.com",
  ].join("\n");

  const html = `
<!DOCTYPE html>
<html lang="en">
  <head><meta charset="utf-8" /></head>
  <body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;background:#ffffff;color:#0b1220;margin:0;padding:24px;line-height:1.65;">
    <div style="max-width:560px;margin:0 auto;font-size:15px;">
      <p style="margin:0 0 14px;">Hi there,</p>
      <p style="margin:0 0 14px;">
        You started grabbing <strong>The Clinic Owner's 5-Minute Call-Capture Vault</strong> on Pyrexx AI, but didn't select your specialty so we could tailor your price-shopper and PPO insurance scripts.
      </p>
      <p style="margin:0 0 18px;">
        <strong>Take 10 seconds to finish and unlock your specialty scripts, 2-minute call-leak scorecard, and 7-point HIPAA phone audit immediately:</strong>
      </p>
      <p style="margin:0 0 22px;">
        <a href="${escapeHtml(resumeUrl)}" style="display:inline-block;background:#2563eb;color:#ffffff;font-weight:600;font-size:14px;padding:11px 22px;border-radius:99px;text-decoration:none;">
          Unlock My Specialty Scripts &rarr;
        </a>
      </p>
      <p style="margin:0;font-size:13px;color:#5b6577;">
        &mdash; Pyrexx AI Team &middot; <a href="https://pyrexxai.com" style="color:#2563eb;">pyrexxai.com</a>
      </p>
    </div>
  </body>
</html>
  `.trim();

  return { subject, text, html };
}