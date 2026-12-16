export interface ClinicVertical {
  slug: string;
  name: string;
  shortName: string;
  headline: string;
  description: string;
  avgLtv: string;
  emrs: string[];
  demoSlug: string;
  painPoints: string[];
  workflows: { title: string; desc: string }[];
  faqs: { q: string; a: string }[];
}

export const CLINIC_VERTICALS: Record<string, ClinicVertical> = {
  medspas: {
    slug: "medspas",
    name: "AI Receptionist for MedSpas & Aesthetic Clinics",
    shortName: "MedSpas",
    headline: "Capture Every High-Ticket Botox, Filler & Laser Inquiry 24/7",
    description:
      "MedSpa prospects call competitors within 60 seconds if they reach voicemail. Pyrexx AI answers every call warmly, handles pricing and pre-care questions, and books consultations straight into Jane App, Boulevard, or Mindbody.",
    avgLtv: "$2,500–$8,000+",
    emrs: ["Jane App", "Boulevard", "Mindbody", "Vagaro", "Aesthetic Record"],
    demoSlug: "luxe-medspa",
    painPoints: [
      "38%+ inbound calls go unanswered while injectors are in treatment rooms.",
      "High-intent price-shoppers calling after 5 PM or on weekends book elsewhere.",
      "Manual recare gaps leave repeat neurotoxin and laser patients overdue.",
    ],
    workflows: [
      { title: "Consultation & Treatment Booking", desc: "Routes distinct appointment lengths (15-min Botox vs. 60-min laser) directly into practitioner columns." },
      { title: "Pricing & Membership Framing", desc: "Answers per-unit/syringe starting pricing and membership perks without sounding scripted." },
      { title: "Included Patient Reactivation", desc: "Automatically re-engages past guests overdue for 4–6 month touch-ups at zero extra fee." },
    ],
    faqs: [
      { q: "Does Pyrexx AI book directly into Boulevard and Jane App?", a: "Yes. We build native calendar integrations so booked consults appear on your schedule immediately." },
      { q: "Can the AI quote Botox and filler pricing accurately?", a: "Yes. We train your agent on your clinic's exact per-unit ranges, consultation deposit rules, and pre-care policies." },
      { q: "How long does MedSpa deployment take?", a: "14 business days from kickoff, with your existing phone number kept via Conditional Call Forwarding." },
    ],
  },
  dental: {
    slug: "dental",
    name: "AI Receptionist for General & Family Dental Practices",
    shortName: "Dental Clinics",
    headline: "Eliminate Voicemail & Turn PPO Calls Into Booked Chairs",
    description:
      "Never lose a new patient D0150 exam or urgent toothache call during busy morning check-ins. Pyrexx AI integrates with Open Dental, Dentrix, and Eaglesoft workflows and reframes PPO insurance questions smoothly.",
    avgLtv: "$3,000–$7,500+",
    emrs: ["Open Dental", "Dentrix", "Dentrix Ascend", "Eaglesoft", "Curve"],
    demoSlug: "bright-dental",
    painPoints: [
      "Front desks juggling check-outs miss 1 in 3 incoming new-patient phone calls.",
      "Generic answering services lose callers asking 'Do you take Delta Dental PPO / Cigna?'",
      "After-hours toothache callers go straight to the nearest emergency dental clinic.",
    ],
    workflows: [
      { title: "PPO Out-of-Network Framing", desc: "Reassures PPO callers that you submit electronic claims as an unrestricted provider and books their exam." },
      { title: "Operatory-Aware Scheduling", desc: "Separates Hygiene recalls from Doctor exams and reserves urgent daily emergency slots." },
      { title: "Overdue Hygiene Reactivation", desc: "Included free with active plans—reactivates patients 6+ months overdue for cleanings." },
    ],
    faqs: [
      { q: "How do you handle Dentrix and Open Dental?", a: "Open Dental connects via REST API; Dentrix and Eaglesoft connect via certified bridge/server sync or staged intake within 14 business days." },
      { q: "Can the AI triage dental emergencies?", a: "Yes. Severe pain, swelling, or knocked-out teeth trigger priority same-day slot booking or warm transfer to your on-call line." },
      { q: "Is a HIPAA BAA included?", a: "Yes. We execute a Business Associate Agreement before launch on BAA-covered telephony." },
    ],
  },
  "cosmetic-dentistry": {
    slug: "cosmetic-dentistry",
    name: "AI Receptionist for Cosmetic Dentistry Practices",
    shortName: "Cosmetic Dentistry",
    headline: "Protect $5,000–$25,000 Veneer & Implant Case Inquiries",
    description:
      "Cosmetic dentistry callers expect boutique hospitality on the very first ring. Pyrexx AI qualifies smile-design, porcelain veneer, and implant inquiries 24/7 with zero hold music.",
    avgLtv: "$5,000–$25,000+",
    emrs: ["Open Dental", "Dentrix", "Eaglesoft", "Mindbody"],
    demoSlug: "bright-dental",
    painPoints: [
      "Paid ad leads for implants and veneers abandon quickly if greeted by voicemail.",
      "High-ticket cosmetic callers hesitate without clear financing & consultation guidance.",
    ],
    workflows: [
      { title: "Smile Consult Qualification", desc: "Captures treatment interest (veneers, whitening, implants) and financing questions cleanly." },
      { title: "Dedicated Doctor Consult Blocks", desc: "Places qualified consults directly into cosmetic doctor consultation windows." },
      { title: "Sub-60s Missed-Call SMS", desc: "Engages web and phone inquiries immediately with private consultation booking links." },
    ],
    faqs: [
      { q: "Can the AI explain 0% APR financing options?", a: "Yes. We calibrate scripts to mention CareCredit or in-house payment plans accurately." },
      { q: "Does it sound robotic on luxury cosmetic calls?", a: "No. Test our Dental & Cosmetic AI demo live on our site—voices use natural pacing and warmth." },
      { q: "What is the pricing?", a: "$1,000 initial EMR setup + $1,000/mo (Overflow) or $1,500/mo (Full-Time), live in 14 business days." },
    ],
  },
  orthodontics: {
    slug: "orthodontics",
    name: "AI Receptionist for Orthodontics & Clear Aligner Studios",
    shortName: "Orthodontics",
    headline: "Capture After-School Parent Calls & Clear Aligner Consults",
    description:
      "Parents call between 4:30 PM and 8:00 PM after school and work to book free braces and Invisalign consultations. Missing just two cases a month costs $12,000+ in revenue.",
    avgLtv: "$5,500–$8,500",
    emrs: ["Open Dental", "Dentrix", "Dolphin", "Ortho2"],
    demoSlug: "bright-dental",
    painPoints: [
      "Evening parent calls hit voicemail right after front-desk staff leave at 5:00 PM.",
      "Busy after-school clinic floors make simultaneous phone answering nearly impossible.",
    ],
    workflows: [
      { title: "After-Hours Parent Capture", desc: "Books teen and adult clear aligner / iTero scan consultations 24/7 including evenings and Saturdays." },
      { title: "Bracket & Aligner Triage", desc: "Handles broken wire or lost tray urgent calls with clear instructions and staff escalation." },
      { title: "Consult No-Show Reduction", desc: "Confirms appointment times and pre-visit expectations to keep ortho consult chairs full." },
    ],
    faqs: [
      { q: "Can we start with after-hours and busy-line coverage?", a: "Yes—our Overflow Plan ($1,000/mo + $1,000 setup) covers evenings, weekends, and peak afternoon clinic hours." },
      { q: "Does it separate teen consults from adult aligner scans?", a: "Yes. Routing rules assign appropriate consult blocks and intake notes automatically." },
      { q: "Do we keep our existing phone number?", a: "Yes. You use Conditional Call Forwarding without porting numbers or replacing VoIP." },
    ],
  },
  dermatology: {
    slug: "dermatology",
    name: "AI Receptionist for Medical & Cosmetic Dermatology",
    shortName: "Dermatology",
    headline: "Triage Urgent Skin Checks & Cosmetic Consults Without Monday Bottlenecks",
    description:
      "Monday morning call spikes overwhelm dermatology front desks. Pyrexx AI handles unlimited concurrent calls—separating priority medical lesion checks from aesthetic procedures seamlessly.",
    avgLtv: "$2,500–$6,000",
    emrs: ["ModMed (EMA)", "DrChrono", "AthenaHealth", "eClinicalWorks", "Nextech"],
    demoSlug: "harbor-dermatology",
    painPoints: [
      "Monday 8:00–11:00 AM phone queues cause high abandonment rates.",
      "Medical dermatology referrals and cosmetic laser inquiries compete for the same phone lines.",
    ],
    workflows: [
      { title: "Medical vs. Cosmetic Routing", desc: "Routes suspicious lesions or acute rashes separately from cosmetic laser/Botox bookings." },
      { title: "Zero Hold-Music Concurrency", desc: "Handles multiple callers simultaneously during morning peaks without busy signals." },
      { title: "HIPAA BAA & Zero PHI Training", desc: "Protected by executed Business Associate Agreement and TLS 1.3 / AES-256 encryption." },
    ],
    faqs: [
      { q: "Does Pyrexx AI give medical advice or diagnose rashes?", a: "Never. Agents strictly follow administrative triage and scheduling protocols and transfer acute concerns to staff." },
      { q: "Can it integrate with ModMed or AthenaHealth?", a: "Yes—we configure custom API/bridge workflows within our 14-business-day launch SLA." },
      { q: "What happens if a patient wants a specific dermatologist?", a: "The AI filters availability by provider preference, location, and visit type." },
    ],
  },
  chiropractic: {
    slug: "chiropractic",
    name: "AI Receptionist for Chiropractic Clinics",
    shortName: "Chiropractic",
    headline: "Book Acute Pain Walk-Ins & Recurring Adjustments While You Adjust",
    description:
      "Patients in acute neck or back pain book the very first chiropractor who picks up the phone. Pyrexx AI answers immediately 24/7 and schedules evaluations straight into ChiroTouch or Jane App.",
    avgLtv: "$1,800–$4,500",
    emrs: ["ChiroTouch", "Jane App", "Cliniko", "Acuity"],
    demoSlug: "apex-chiropractic",
    painPoints: [
      "Small front desks cannot answer phones while checking in patients and running therapies.",
      "Acute pain callers immediately dial the next local chiropractor if sent to voicemail.",
    ],
    workflows: [
      { title: "Same-Day Acute Evaluation Booking", desc: "Prioritizes urgent back/neck pain new patients into open same-day evaluation blocks." },
      { title: "Auto-Accident / Wellness Triage", desc: "Distinguishes personal injury, insurance PPO, and cash wellness package callers cleanly." },
      { title: "Free Past-Patient Reactivation", desc: "Re-engages dormant wellness patients for quarterly maintenance tune-ups." },
    ],
    faqs: [
      { q: "Do you support ChiroTouch and Jane App?", a: "Yes. Both are supported during our 14-business-day custom onboarding." },
      { q: "Can callers reschedule existing adjustments by phone?", a: "Yes, 24/7—freeing your front desk from routine calendar shuffling." },
      { q: "What does it cost?", a: "$1,000 initial setup + $1,000/mo Overflow or $1,500/mo Full-Time." },
    ],
  },
  "physical-therapy": {
    slug: "physical-therapy",
    name: "AI Receptionist for Physical Therapy & Sports Rehab",
    shortName: "Physical Therapy & Rehab",
    headline: "Schedule Post-Op Evaluations & Recurring Rehab Visits Effortlessly",
    description:
      "Post-surgical and sports injury referrals require 60-minute evaluations and multi-visit scheduling. Pyrexx AI answers every referral call on the first ring while therapists stay hands-on.",
    avgLtv: "$2,200–$5,000",
    emrs: ["Jane App", "Cliniko", "WebPT Bridge", "ChiroTouch"],
    demoSlug: "kinetic-pt",
    painPoints: [
      "Clinic staff assisting patients on the rehab floor miss high-value orthopedic referrals.",
      "Callers unsure about direct-access referral rules hang up without booking.",
    ],
    workflows: [
      { title: "Direct-Access & Referral Clarity", desc: "Explains your state's direct-access evaluation rules and captures orthopedic script details." },
      { title: "Multi-Session Eval Placement", desc: "Schedules 60-minute initial DPT evaluations and notes preferred recurring weekly windows." },
      { title: "Cancellation Backfill", desc: "Reaches out to dormant or waitlist patients when same-week rehab slots open." },
    ],
    faqs: [
      { q: "Can it route between general PT and specialized Sports Rehab?", a: "Yes—callers are matched by injury type (post-op, pelvic floor, dry needling, sports rehab) to the right DPT." },
      { q: "Is HIPAA covered for referral intake?", a: "Yes, with an executed BAA before launch." },
      { q: "How fast can we go live?", a: "14 business days from kickoff." },
    ],
  },
  "behavioral-health": {
    slug: "behavioral-health",
    name: "AI Intake Receptionist for Behavioral Health Group Practices",
    shortName: "Behavioral Health",
    headline: "Clinician Matching, Insurance Routing & 988 Safety for 5–25 Therapist Practices",
    description:
      "Group practices spend thousands monthly on directories and ads—only for 1 overworked coordinator to miss evening and lunch calls. Pyrexx AI matches callers to the right clinician by license, modality, and insurance panel under strict HIPAA BAA and 988 crisis guardrails.",
    avgLtv: "$3,500–$6,000+",
    emrs: ["SimplePractice", "TherapyNotes", "Jane App", "Cliniko"],
    demoSlug: "oaktree-counseling",
    painPoints: [
      "Over 70% of therapy inquiries happen after 5 PM or between sessions when coordinators are off.",
      "Matching callers across 5–25 therapists (LCSW, LMFT, PsyD, EMDR, Aetna/BCBS) creates deep bottlenecks.",
      "Generic AI wrappers fail HIPAA BAA standards and lack deterministic self-harm crisis protocols.",
    ],
    workflows: [
      { title: "Structured Clinician & Modality Matching", desc: "Filters open clinicians in real time by insurance panel, age group (Teen/Adult/Couples), telehealth vs. in-person, and modality (EMDR/CBT)." },
      { title: "Deterministic 988 Crisis Guardrail", desc: "Immediately bypasses intake on self-harm cues, delivers calm 988 Lifeline guidance, and warm-transfers to your on-call clinical supervisor." },
      { title: "HIPAA BAA & Zero-PHI Web Isolation", desc: "Call pipelines run on BAA-covered telephony with zero foundation-model training on client disclosures." },
    ],
    faqs: [
      { q: "Will you sign a HIPAA Business Associate Agreement (BAA)?", a: "Yes—executed before launch, with clinical audio/transcripts isolated strictly on HIPAA-BAA telephony infrastructure." },
      { q: "How does 988 emergency routing work?", a: "Deterministic safety rules override normal booking whenever crisis terms arise—immediately providing 988 and initiating warm supervisor transfer to a dedicated back-line." },
      { q: "Does it integrate with SimplePractice and TherapyNotes?", a: "Yes. We map availability and intake workflows directly during our 14-business-day onboarding." },
    ],
  },
  audiology: {
    slug: "audiology",
    name: "AI Receptionist for Audiology & Hearing Aid Centers",
    shortName: "Audiology",
    headline: "Warm, Patient-Friendly Voice Reception for Every Hearing Consult",
    description:
      "Audiology callers strongly prefer speaking over the phone rather than filling out web forms—and 1–3 provider clinics cannot afford missed bilateral hearing aid consultations.",
    avgLtv: "$4,500–$7,500",
    emrs: ["CounselEAR Bridge", "Blueprint OMS Bridge", "Jane App", "AthenaHealth"],
    demoSlug: "clarity-audiology",
    painPoints: [
      "Older demographics hang up quickly on fast IVR phone trees or voicemail.",
      "Small teams in sound booths miss $5,000+ hearing device evaluation calls.",
    ],
    workflows: [
      { title: "Natural, Unhurried Vocal Pacing", desc: "Calibrated for clear articulation, warm patience, and zero frustrating 'press 1 for...' menus." },
      { title: "Diagnostic vs. Device Tune-Up Routing", desc: "Schedules full bilateral hearing exams separately from 30-minute hearing aid repairs." },
      { title: "Family Caregiver Coordination", desc: "Smoothly captures adult children calling to schedule evaluations for parents." },
    ],
    faqs: [
      { q: "Can we adjust the AI voice speed and tone for older callers?", a: "Yes—our empathetic, human-like voice personas are tuned specifically for clarity and warmth." },
      { q: "Does it handle third-party benefits like TruHearing inquiries?", a: "Yes, based on your exact practice policy rules." },
      { q: "How quickly can our hearing center launch?", a: "14 business days from kickoff." },
    ],
  },
  "medical-weight-loss": {
    slug: "medical-weight-loss",
    name: "AI Receptionist for Medical Weight Loss (GLP-1) Clinics",
    shortName: "GLP-1 Weight Loss",
    headline: "Convert $80–$150 Paid Ad Leads Into Booked GLP-1 Consults Instantly",
    description:
      "Paid Meta and Google leads for Semaglutide and Tirzepatide programs go cold in minutes if sent to voicemail. Pyrexx AI answers 24/7, explains program memberships, and books lab-ready consults immediately.",
    avgLtv: "$3,500–$9,000+",
    emrs: ["Jane App", "DrChrono", "AthenaHealth", "Boulevard", "Mindbody"],
    demoSlug: "vitality-glp1",
    painPoints: [
      "Paid ad costs per inquiry ($80–$150) are wasted whenever calls hit after-hours voicemail.",
      "Front desks spend hours answering identical program, lab-work, and pricing questions.",
    ],
    workflows: [
      { title: "24/7 Speed-to-Lead Voice & SMS", desc: "Answers inbound calls and texts in seconds while buyer intent is highest." },
      { title: "Program & Lab Pre-Qualification", desc: "Explains monthly membership structures, physician oversight, and initial metabolic lab steps." },
      { title: "Lapsed Patient Reactivation", desc: "Included free—re-engages paused weight-loss clients for maintenance follow-ups." },
    ],
    faqs: [
      { q: "Does the AI prescribe or give clinical weight-loss medical advice?", a: "No. It covers program structure, pricing, and lab scheduling—leaving all clinical eligibility to your providers." },
      { q: "Can it handle high ad-driven call bursts?", a: "Yes. Concurrent call capacity prevents busy signals during peak campaign hours." },
      { q: "What is the pricing?", a: "$1,000 initial setup + $1,000/mo Overflow or $1,500/mo Full-Time, with Database Reactivation free." },
    ],
  },
  "hormone-therapy": {
    slug: "hormone-therapy",
    name: "AI Receptionist for Hormone Replacement Therapy (HRT) Clinics",
    shortName: "HRT & Longevity",
    headline: "Streamline Fasting Lab Scheduling & Recurring TRT/HRT Memberships",
    description:
      "HRT and longevity patients expect discreet, knowledgeable, HIPAA-compliant phone hospitality. Pyrexx AI handles initial inquiries, fasting morning blood-draw scheduling, and provider reviews 24/7.",
    avgLtv: "$3,500–$9,500+",
    emrs: ["AthenaHealth", "DrChrono", "Jane App", "eClinicalWorks", "ModMed"],
    demoSlug: "prime-hrt",
    painPoints: [
      "Early-morning fasting lab calls and evening inquiries fall outside 9–5 desk hours.",
      "Discreet callers avoid leaving personal hormone inquiries on shared clinic voicemails.",
    ],
    workflows: [
      { title: "Morning Fasting Lab Routing", desc: "Books early blood-draw appointments and automatically pairs follow-up provider consultations." },
      { title: "Membership & Pricing Clarity", desc: "Explains transparent monthly TRT/BHRT care tiers without awkward hold times." },
      { title: "HIPAA BAA Protection", desc: "Protects sensitive hormone health calls under executed BAA and encrypted pipelines." },
    ],
    faqs: [
      { q: "Can the AI book fasting morning blood draws first?", a: "Yes. Scheduling rules restrict baseline lab appointments to your preferred morning windows." },
      { q: "How discreet is the greeting and handling?", a: "Completely HIPAA-aligned, empathetic, and calibrated to your clinic's exact brand tone." },
      { q: "How long does onboarding take?", a: "14 business days from kickoff." },
    ],
  },
};

export const CLINIC_VERTICAL_SLUGS = Object.keys(CLINIC_VERTICALS);