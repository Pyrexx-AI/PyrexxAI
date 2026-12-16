import { getSupabaseClient } from "@/lib/supabase";

export interface DemoProspectProfile {
  slug: string;
  clinicName: string;
  specialty: string;
  providers: string[];
  insurances: string[];
  hours: string;
  isFallbackSample: boolean;
}

const FALLBACK_SAMPLES: Record<string, DemoProspectProfile> = {
  "luxe-medspa": {
    slug: "luxe-medspa",
    clinicName: "Luxe Aesthetics MedSpa",
    specialty: "MedSpa / Aesthetics",
    providers: ["Dr. Claire Jenkins, MD (Injectables & Laser)", "Taylor Brooks, NP-C (Dermal Fillers)"],
    insurances: ["Self-Pay", "VIP Membership", "CareCredit", "Cherry Financing"],
    hours: "Mon–Sat 9:00 AM – 6:00 PM ET",
    isFallbackSample: true,
  },
  "bright-dental": {
    slug: "bright-dental",
    clinicName: "Bright Smile Dental & Ortho",
    specialty: "Dental, Cosmetic & Orthodontics",
    providers: ["Dr. David Chen, DDS (General & Crowns)", "Dr. Maya Patel, DMD (Invisalign & Veneers)"],
    insurances: ["Delta Dental PPO", "Cigna PPO (Unrestricted OON)", "MetLife", "Self-Pay"],
    hours: "Mon–Fri 7:30 AM – 5:30 PM ET",
    isFallbackSample: true,
  },
  "harbor-dermatology": {
    slug: "harbor-dermatology",
    clinicName: "Harbor Dermatology",
    specialty: "Medical & Cosmetic Dermatology",
    providers: ["Dr. Elena Alvarez, MD (Skin Exams & Mohs)", "Jordan Reed, PA-C (Acne & Aesthetics)"],
    insurances: ["Aetna", "BlueCross BlueShield", "Medicare", "Self-Pay Cosmetic"],
    hours: "Mon–Fri 8:00 AM – 5:00 PM ET",
    isFallbackSample: true,
  },
  "apex-chiropractic": {
    slug: "apex-chiropractic",
    clinicName: "Apex Spine & Wellness",
    specialty: "Chiropractic Care",
    providers: ["Dr. Nathan Miller, DC (Acute Spine & Adjustments)", "Dr. Priya Nair, DC (Decompression)"],
    insurances: ["BlueCross PPO", "UnitedHealthcare", "Auto/PI Lien", "Cash Wellness Packages"],
    hours: "Mon–Fri 8:00 AM – 6:30 PM ET, Sat 9:00 AM – 1:00 PM",
    isFallbackSample: true,
  },
  "kinetic-pt": {
    slug: "kinetic-pt",
    clinicName: "Kinetic PT & Rehab",
    specialty: "Physical Therapy",
    providers: ["Dr. Hannah Cole, DPT (Post-Op Knee/Shoulder)", "Marcus Webb, DPT (Manual Therapy)"],
    insurances: ["Aetna", "BCBS", "Medicare Part B", "Direct-Access Self-Pay"],
    hours: "Mon–Fri 7:00 AM – 7:00 PM ET",
    isFallbackSample: true,
  },
  "peak-sports-rehab": {
    slug: "peak-sports-rehab",
    clinicName: "Peak Sports Rehab",
    specialty: "Sports Rehab & Performance",
    providers: ["Dr. Devon Brooks, DPT, OCS (Dry Needling)", "Carla Gomez, ATC (Return-to-Sport)"],
    insurances: ["Out-of-Network PPO Superbill", "HSA / FSA", "Athlete Performance Packages"],
    hours: "Mon–Sat 7:30 AM – 6:30 PM ET",
    isFallbackSample: true,
  },
  "oaktree-counseling": {
    slug: "oaktree-counseling",
    clinicName: "Oaktree Counseling Group",
    specialty: "Therapy & Behavioral Health",
    providers: ["Dr. Sarah Lin, PsyD (Anxiety & EMDR)", "Mark Vance, LCSW (Adults & Trauma)", "Elena Cruz, LMFT (Teens & Couples)"],
    insurances: ["Aetna", "BlueCross BlueShield", "UnitedHealthcare", "Self-Pay"],
    hours: "Mon–Fri 8:00 AM – 7:00 PM ET (In-Person & Telehealth)",
    isFallbackSample: true,
  },
  "clarity-audiology": {
    slug: "clarity-audiology",
    clinicName: "Clarity Hearing Center",
    specialty: "Audiology & Hearing Aids",
    providers: ["Dr. Thomas Brooks, AuD (Diagnostic Hearing Tests)", "Dr. Rachel Kim, AuD (Bilateral Fittings)"],
    insurances: ["TruHearing", "BCBS Federal", "Medicare (Diagnostic)", "0% Device Financing"],
    hours: "Mon–Fri 8:30 AM – 5:00 PM ET",
    isFallbackSample: true,
  },
  "vitality-glp1": {
    slug: "vitality-glp1",
    clinicName: "Vitality Metabolic Weight Loss",
    specialty: "Medical Weight Loss (GLP-1)",
    providers: ["Dr. Kevin Park, MD (Medical Obesity Specialist)", "Amber Hayes, NP (GLP-1 Titration)"],
    insurances: ["Monthly Medical Membership", "HSA / FSA", "Lab-Included Cash Plans"],
    hours: "Mon–Fri 8:30 AM – 6:00 PM ET, Sat 9:00 AM – 2:00 PM",
    isFallbackSample: true,
  },
  "prime-hrt": {
    slug: "prime-hrt",
    clinicName: "Prime Longevity & HRT",
    specialty: "Hormone Replacement Therapy (HRT)",
    providers: ["Dr. Lucas Grant, MD (TRT & Men's Longevity)", "Sophia Chen, FNP-C (Bioidentical HRT)"],
    insurances: ["All-Inclusive TRT/HRT Membership", "HSA / FSA", "Diagnostic Quest/LabCorp Orders"],
    hours: "Mon–Fri 7:30 AM – 5:30 PM ET (Early Fasting Labs)",
    isFallbackSample: true,
  },
};

function sanitizeStringArray(val: unknown, maxItems = 6): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => String(item).replace(/[<>{}`]/g, "").trim().slice(0, 80))
    .filter(Boolean)
    .slice(0, maxItems);
}

function titleFromSlug(slug: string): string {
  return slug
    .replace(/[^a-zA-Z0-9-]+/g, " ")
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ")
    .slice(0, 80);
}

export async function resolveDemoProspect(slug: string): Promise<DemoProspectProfile> {
  const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 80) || "luxe-medspa";

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data } = await supabase
        .from("demo_prospects")
        .select("slug, clinic_name, specialty, providers, insurances, hours")
        .eq("slug", cleanSlug)
        .maybeSingle();

      if (data) {
        return {
          slug: data.slug,
          clinicName: String(data.clinic_name).replace(/[<>{}`]/g, "").slice(0, 100),
          specialty: String(data.specialty || "Private Practice").replace(/[<>{}`]/g, "").slice(0, 80),
          providers: sanitizeStringArray(data.providers),
          insurances: sanitizeStringArray(data.insurances),
          hours: String(data.hours || "Mon–Fri 8:00 AM – 6:00 PM").replace(/[<>{}`]/g, "").slice(0, 80),
          isFallbackSample: false,
        };
      }
    } catch (err) {
      console.warn("[Demo Prospect Lookup Warning]:", err);
    }
  }

  if (FALLBACK_SAMPLES[cleanSlug]) {
    return FALLBACK_SAMPLES[cleanSlug];
  }

  return {
    slug: cleanSlug,
    clinicName: `${titleFromSlug(cleanSlug)} Clinic`,
    specialty: "Private Practice Healthcare & Wellness",
    providers: ["Lead Clinician", "Practice Intake Coordinator"],
    insurances: ["Major PPO Plans", "Electronic Claim Filing", "Self-Pay"],
    hours: "Mon–Fri 8:00 AM – 6:00 PM",
    isFallbackSample: true,
  };
}