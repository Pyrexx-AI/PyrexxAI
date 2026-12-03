import type { Metadata } from "next";
import DashboardClient from "./DashboardClient";
import PageHeader from "@/components/ui/PageHeader";
import { Section } from "@/components/ui/Section";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Live Client Dashboard Preview",
  description:
    "Explore the actual Pyrexx AI client dashboard experience. View pickup rates, call intents, booked appointments, analytics, and profile settings with sample clinic data.",
  path: "/dashboard",
});

export default function DashboardDemoPage() {
  return (
    <>
      <PageHeader
        trail={[{ name: "Live Dashboard", path: "/dashboard" }]}
        eyebrow="Interactive Client Dashboard Preview"
        title={<>Your AI front desk, <span className="text-gradient">in real time.</span></>}
      >
        Explore an interactive preview of the live client portal at app.pyrexxai.com using sample clinic data. No credit card required.
      </PageHeader>
      <Section flushTop>
        <div style={{ height: 24 }} />
        <DashboardClient />
      </Section>
    </>
  );
}