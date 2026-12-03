import type { Metadata } from "next";
import PageHeader from "@/components/ui/PageHeader";
import { Section } from "@/components/ui/Section";
import ProgrammaticVoiceDemo from "@/components/demo/ProgrammaticVoiceDemo";
import { resolveDemoProspect } from "@/lib/demo/prospects";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const profile = await resolveDemoProspect(params.slug);
  return {
    title: `${profile.clinicName} — Live AI Receptionist Prototype | Pyrexx AI`,
    description: `Interactive AI Receptionist simulation prepared for ${profile.clinicName} (${profile.specialty}).`,
    robots: { index: false, follow: false },
  };
}

export default async function ProgrammaticDemoPage({
  params,
}: {
  params: { slug: string };
}) {
  const profile = await resolveDemoProspect(params.slug);

  return (
    <>
      <PageHeader
        trail={[{ name: "Live Demo Prototype", path: `/demo/${profile.slug}` }]}
        eyebrow={`Custom AI Prototype · ${profile.specialty}`}
        title={
          <>
            Hear <span className="text-gradient">{profile.clinicName}&apos;s</span> AI Receptionist Live.
          </>
        }
      >
        Simulated interactive preview built using public practice details—not an active patient line. Test how Pyrexx AI answers patient questions, handles insurance FAQs, and books consultations in real time.
      </PageHeader>

      <Section flushTop>
        <div style={{ height: 24 }} />
        <ProgrammaticVoiceDemo profile={profile} />
      </Section>
    </>
  );
}