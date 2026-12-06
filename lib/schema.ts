import { SITE, absoluteUrl } from "@/lib/site";

/** schema.org builders. Each returns a plain object for <JsonLd data={...} />. */

export const organizationSchema = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE.url}/#organization`,
  name: SITE.name,
  url: SITE.url,
  logo: absoluteUrl("/logo.png"),
  description: SITE.tagline,
  email: SITE.email,
  founder: { "@type": "Person", name: SITE.founder, jobTitle: SITE.founderTitle },
  sameAs: SITE.social.map((s) => s.href),
  areaServed: { "@type": "Country", name: "United States" },
  knowsAbout: [
    "AI Voice Receptionist",
    "HIPAA-Compliant Patient Intake",
    "MedSpa Appointment Automation",
    "Dental Practice Management System Integration",
    "Behavioral Health Intake & 988 Safety Routing",
    "GLP-1 & HRT Clinic Scheduling",
    "Orthodontic Consultation Booking",
  ],
  contactPoint: [
    {
      "@type": "ContactPoint",
      email: SITE.email,
      telephone: "+13023376310",
      contactType: "sales",
      availableLanguage: "English",
      areaServed: "US",
    },
    {
      "@type": "ContactPoint",
      email: SITE.supportEmail,
      contactType: "customer support",
      availableLanguage: "English",
      areaServed: "US",
    },
  ],
});

export const websiteSchema = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE.url}/#website`,
  url: SITE.url,
  name: SITE.name,
  publisher: { "@id": `${SITE.url}/#organization` },
  inLanguage: "en-US",
});

export const softwareSchema = () => ({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Pyrexx AI Voice Receptionist Platform",
  url: SITE.url,
  operatingSystem: "Cloud / Web",
  applicationCategory: "BusinessApplication",
  applicationSubCategory: "Healthcare Voice AI Receptionist",
  provider: { "@id": `${SITE.url}/#organization` },
  featureList: [
    "24/7 HIPAA-Compliant AI Voice Reception",
    "Two-Way EMR & PMS Calendar Integration",
    "PPO / Out-of-Network Insurance FAQ Routing",
    "Deterministic 988 Crisis & Clinical Triage Escalation",
    "Included Patient Database Reactivation",
  ],
  offers: {
    "@type": "AggregateOffer",
    priceCurrency: "USD",
    lowPrice: "1000.00",
    highPrice: "1500.00",
    offerCount: 2,
    offers: [
      {
        "@type": "Offer",
        name: "Overflow AI Receptionist",
        price: "1000.00",
        priceCurrency: "USD",
        description: "After-hours, weekend, and break coverage (+ $1,000 one-time EMR setup).",
        url: absoluteUrl("/pricing"),
      },
      {
        "@type": "Offer",
        name: "Full-Time AI Receptionist",
        price: "1500.00",
        priceCurrency: "USD",
        description: "100% 24/7 inbound coverage (+ $1,000 one-time EMR setup).",
        url: absoluteUrl("/pricing"),
      },
    ],
  },
});

export const breadcrumbSchema = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [{ name: "Home", path: "/" }, ...items].map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.name,
    item: absoluteUrl(item.path),
  })),
});

export const faqSchema = (faqs: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
});

export const serviceSchema = (s: { name: string; description: string; path: string }) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  name: s.name,
  description: s.description,
  url: absoluteUrl(s.path),
  provider: { "@id": `${SITE.url}/#organization` },
  areaServed: { "@type": "Country", name: "United States" },
  audience: {
    "@type": "Audience",
    audienceType:
      "MedSpas, Dental Clinics, Orthodontics, Dermatology, Chiropractic, Physical Therapy, Behavioral Health, Audiology, GLP-1 & HRT Practices",
  },
});

export const webPageSchema = (p: { name: string; description: string; path: string; dateModified: string }) => ({
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: p.name,
  description: p.description,
  url: absoluteUrl(p.path),
  dateModified: p.dateModified,
  isPartOf: { "@id": `${SITE.url}/#website` },
});

export const collectionPageSchema = (p: {
  name: string;
  description: string;
  path: string;
  items: { name: string; path: string }[];
}) => ({
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: p.name,
  description: p.description,
  url: absoluteUrl(p.path),
  isPartOf: { "@id": `${SITE.url}/#website` },
  mainEntity: {
    "@type": "ItemList",
    itemListElement: p.items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  },
});