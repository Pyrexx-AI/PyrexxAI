export type IntegrationDetail = {
  slug: string;
  name: string;
  category: string;
  emrName: string;
  description: string;
  heroHeadline: string;
  benefits: string[];
  features: { title: string; desc: string }[];
};

export const INTEGRATIONS: Record<string, IntegrationDetail> = {
  "jane-app-medspa": {
    slug: "jane-app-medspa",
    name: "Jane App AI Receptionist for MedSpas & PT Clinics",
    category: "MedSpas & Physical Therapy",
    emrName: "Jane App",
    heroHeadline: "Seamless Jane App EMR Voice Automation",
    description:
      "Connect Pyrexx AI natively to your Jane App calendar. Our empathetic voice receptionist handles inbound phone calls 24/7, checks practitioner openings in real time, and writes Botox, dermal filler, or PT evaluation bookings directly into your schedule.",
    benefits: [
      "Zero double bookings: Reads live Jane App practitioner availability.",
      "Service-specific duration routing (Consults vs. Evaluations).",
      "Instant patient SMS text-back on missed calls.",
      "Signed HIPAA Business Associate Agreement (BAA) included.",
    ],
    features: [
      { title: "Real-Time Jane App Sync", desc: "Creates or updates patient appointment slots without manual front-desk entry." },
      { title: "Treatment FAQ & Pricing Agent", desc: "Answers patient questions regarding treatments, package pricing, and pre-care prep." },
      { title: "24/7 After-Hours Intake", desc: "Captures evening and weekend callers when your front desk is closed." },
    ],
  },
  "boulevard-aesthetics": {
    slug: "boulevard-aesthetics",
    name: "Boulevard EMR AI Receptionist for Aesthetic Clinics",
    category: "Aesthetic Surgery & MedSpas",
    emrName: "Boulevard",
    heroHeadline: "Enterprise Boulevard Integration for High-Volume MedSpas",
    description:
      "Automate your front desk with a sympathetic, human-like AI receptionist designed for Boulevard EMR users. Elevate client hospitality and capture every high-LTV cosmetic consult.",
    benefits: [
      "Direct Boulevard calendar & client management sync.",
      "Automated pre-visit & deposit policy guidance.",
      "Custom voice training tailored to luxury aesthetics.",
      "Full HIPAA compliance and BAA protection.",
    ],
    features: [
      { title: "Boulevard Schedule Optimization", desc: "Intelligently fills practitioner schedule gaps to maximize clinic hourly revenue." },
      { title: "Pre-Treatment Consultation Screening", desc: "Qualifies high-intent cosmetic leads before placing them directly into your calendar." },
      { title: "Multi-Location Support", desc: "Routes inbound calls seamlessly across multiple aesthetic clinic locations." },
    ],
  },
  "mindbody-dental": {
    slug: "mindbody-dental",
    name: "Mindbody AI Voice Agent for Wellness & Aesthetic Practices",
    category: "Wellness & Aesthetic Practices",
    emrName: "Mindbody",
    heroHeadline: "Eliminate Unanswered Patient Calls with Mindbody AI Automation",
    description:
      "Never send a high-value wellness or aesthetic consult to voicemail again. Pyrexx AI connects directly into Mindbody to schedule patient visits 24/7.",
    benefits: [
      "24/7 overflow and after-hours call routing.",
      "Free Database Reactivation add-on for dormant members.",
      "Mindbody appointment availability read & write integration.",
      "Sub-second conversational voice responsiveness.",
    ],
    features: [
      { title: "Priority Triage Routing", desc: "Distinguishes urgent care needs from routine visits and escalates to staff cleanly." },
      { title: "Mindbody Schedule Maintenance", desc: "Allows callers to book or reschedule appointments effortlessly 24/7." },
      { title: "Membership & Package Intake", desc: "Guides callers smoothly through introductory consultations and membership benefits." },
    ],
  },
  "open-dental-ai": {
    slug: "open-dental-ai",
    name: "Open Dental AI Receptionist for Dental & Orthodontic Clinics",
    category: "Dental & Orthodontics",
    emrName: "Open Dental",
    heroHeadline: "Two-Way Open Dental Voice Automation for Modern Dental Practices",
    description:
      "Connect Pyrexx AI directly to Open Dental's REST API to look up existing patients, book hygiene or D0150 new-patient exams by operatory chair, and explain PPO out-of-network benefits warmly.",
    benefits: [
      "Direct Open Dental REST API read/write into operatories.",
      "Intelligent PPO In-Network & Out-of-Network fee framing.",
      "After-school & weekend orthodontic consult capture.",
      "Signed HIPAA BAA and zero-loop staff escalation.",
    ],
    features: [
      { title: "Operatory-Aware Scheduling", desc: "Distinguishes Hygiene columns from Doctor / New Patient exam chairs automatically." },
      { title: "PPO Insurance FAQ Framing", desc: "Turns 'Do you take my PPO?' into booked appointments with electronic claim submission reassurance." },
      { title: "Emergency Toothache Triage", desc: "Identifies acute pain/swelling and escalates to your on-call dental line." },
    ],
  },
  "dentrix-dental": {
    slug: "dentrix-dental",
    name: "Dentrix AI Voice Receptionist for Dental Practices",
    category: "General & Cosmetic Dentistry",
    emrName: "Dentrix",
    heroHeadline: "24/7 AI Front Desk Engineered for Dentrix & Dentrix Ascend",
    description:
      "Capture every new-patient hygiene call, crown/veneer inquiry, and after-hours dental emergency—synchronized with your Dentrix or Dentrix Ascend workflow within 14 business days.",
    benefits: [
      "Supports Dentrix Ascend & local server bridge workflows.",
      "Captures peak Monday morning & lunch-hour call spikes.",
      "Free Patient Database Reactivation for overdue hygiene recalls.",
      "Signed HIPAA BAA executed before go-live.",
    ],
    features: [
      { title: "Recare & Reactivation Engine", desc: "Fills empty hygiene chairs by re-engaging patients overdue for 6-month cleanings." },
      { title: "Cosmetic Consult Qualification", desc: "Handles veneer, implant, and whitening inquiries without front-desk bottlenecks." },
      { title: "Warm Staff Handoff", desc: "Routes urgent clinical questions to a dedicated back-line cell without forwarding loops." },
    ],
  },
  "simplepractice-therapy": {
    slug: "simplepractice-therapy",
    name: "SimplePractice AI Intake Receptionist for Behavioral Health",
    category: "Behavioral Health Group Practices (5–25 Clinicians)",
    emrName: "SimplePractice",
    heroHeadline: "Empathetic, HIPAA-Compliant AI Intake for Therapy Group Practices",
    description:
      "Stop losing $4,500+ LTV therapy clients to after-hours voicemail. Pyrexx AI matches callers by license, modality (EMDR, CBT, Couples), and insurance panel directly with your SimplePractice workflow.",
    benefits: [
      "Structured clinician-matching across 5–25+ therapists.",
      "Deterministic 988 Suicide & Crisis Lifeline safety guardrails.",
      "HIPAA BAA executed on voice infrastructure with zero PHI model training.",
      "Captures evening & weekend intake calls after coordinators clock out.",
    ],
    features: [
      { title: "Modality & Insurance Matching", desc: "Matches adult, teen, and couples callers to in-network clinicians accepting new clients." },
      { title: "Deterministic 988 Safety Protocol", desc: "Immediately bypasses scheduling on crisis keywords with compassionate 988 guidance & supervisor transfer." },
      { title: "SimplePractice Workflow Sync", desc: "Logs structured non-diagnostic intake requests ready for coordinator placement." },
    ],
  },
  "chirotouch-rehab": {
    slug: "chirotouch-rehab",
    name: "ChiroTouch AI Voice Agent for Chiropractic & Sports Rehab",
    category: "Chiropractic & Physical Therapy",
    emrName: "ChiroTouch",
    heroHeadline: "Never Miss an Acute Pain Caller in Your Chiropractic or PT Clinic",
    description:
      "While your clinicians are hands-on with patients, Pyrexx AI answers every call immediately—booking acute spine evaluations, sports rehab sessions, and recurring adjustments into ChiroTouch or Jane App.",
    benefits: [
      "Zero hold time while staff assist patients on the clinic floor.",
      "Separates acute walk-in/same-day pain from routine adjustments.",
      "Free Database Reactivation for past maintenance patients.",
      "14-business-day custom onboarding guaranteed.",
    ],
    features: [
      { title: "Same-Day Acute Slot Capture", desc: "Books urgent lower-back or neck pain callers into designated evaluation blocks." },
      { title: "Multi-Visit Plan Scheduling", desc: "Coordinates recurring rehab cadence without overwhelming front-desk staff." },
      { title: "Insurance & Cash Package Clarity", desc: "Explains initial exam fees and out-of-network verification smoothly." },
    ],
  },
  "glp1-hrt-clinics": {
    slug: "glp1-hrt-clinics",
    name: "AI Receptionist for Medical Weight Loss (GLP-1) & HRT Clinics",
    category: "GLP-1 Metabolic & Hormone Optimization",
    emrName: "DrChrono / Athena / Jane",
    heroHeadline: "Sub-Second Speed-to-Lead for GLP-1 & Hormone Replacement Clinics",
    description:
      "When you pay $80–$150 per Meta/Google ad lead, hitting voicemail burns ad spend instantly. Pyrexx AI answers every inbound call and web inquiry 24/7, qualifies lab/program readiness, and books consultations into your EMR.",
    benefits: [
      "Protects paid ad ROI with instant 24/7 voice & SMS pickup.",
      "Pre-qualifies program fit, fasting lab slots & membership tiers.",
      "Integrates with Jane App, DrChrono, ModMed & AthenaHealth.",
      "Free Database Reactivation for lapsed hormone & weight-loss members.",
    ],
    features: [
      { title: "Program & Lab Pre-Screening", desc: "Answers Semaglutide/Tirzepatide & TRT program FAQs without giving medical advice." },
      { title: "Fasting Morning Slot Routing", desc: "Intelligently schedules early morning bloodwork appointments before provider consults." },
      { title: "HIPAA-Compliant Lead Capture", desc: "Keeps sensitive metabolic & hormone intake protected under executed BAA." },
    ],
  },
};

export const INTEGRATION_SLUGS = Object.keys(INTEGRATIONS);