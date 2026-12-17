import type { Metadata } from "next";
import DashboardClient from "./DashboardClient";
import PageHeader from "@/components/ui/PageHeader";
import { Section } from "@/components/ui/Section";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Live Call & Intent Analytics Dashboard Preview",
  description:
    "Explore the live Pyrexx AI Call & Customer Intent Analytics dashboard: pickup rates, call intent breakdowns, booked appointments, AI summaries, and HIPAA-safe settings.",
  path: "/dashboard",
});

export default function DashboardDemoPage() {
  return (
    <>
      <PageHeader
        trail={[{ name: "Live Dashboard", path: "/dashboard" }]}
        eyebrow="Live Call & Customer Intent Analytics Preview"
        title={
          <>
            Stop Flying Blind on <span className="text-gradient">Inbound Patient Calls.</span>
          </>
        }
      >
        Most clinic owners track ad spend and EHR revenue&mdash;yet have zero visibility into why callers hang up. Explore our interactive portal mirror using sample clinic data.
      </PageHeader>
      <Section flushTop>
        <div style={{ height: 24 }} />
        <DashboardClient />
      </Section>
    </>
  );
}