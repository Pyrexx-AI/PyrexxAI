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
  "oaktree-counseling": {
    slug: "oaktree-counseling",
    clinicName: "Oaktree Counseling Group",
    specialty: "Therapy & Behavioral Health",
    providers: ["Dr. Sarah Lin, PsyD (Anxiety & EMDR)", "Mark Vance, LCSW (Couples)", "Elena Cruz, LMFT (Teens)"],
    insurances: ["Aetna", "BlueCross BlueShield", "UnitedHealthcare", "Self-Pay"],
    hours: "Mon–Fri 8:00 AM – 7:00 PM ET",
    isFallbackSample: true,
  },
  "luxe-medspa": {
    slug: "luxe-medspa",
    clinicName: "Luxe Aesthetics MedSpa",
    specialty: "MedSpa / Aesthetics",
    providers: ["Dr. Claire Jenkins, MD", "Taylor Brooks, NP-C"],
    insurances: ["Self-Pay", "Membership Packages", "CareCredit"],
    hours: "Mon–Sat 9:00 AM – 6:00 PM ET",
    isFallbackSample: true,
  },
  "bright-dental": {
    slug: "bright-dental",
    clinicName: "Bright Smile Dental & Ortho",
    specialty: "Dental & Orthodontics",
    providers: ["Dr. David Chen, DDS", "Dr. Maya Patel, DMD (Invisalign)"],
    insurances: ["Delta Dental PPO", "Cigna PPO (Unrestricted OON)", "MetLife", "Self-Pay"],
    hours: "Mon–Fri 7:30 AM – 5:30 PM ET",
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