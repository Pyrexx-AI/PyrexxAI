import { Section, SectionHead } from "@/components/ui/Section";

const ROWS = [
  ["Agent Persona", "Generic robotic template voices", "Emotionally intelligent, clinic-trained voice"],
  ["Setup Effort", "You configure everything yourself", "Done-for-you in 14 business days"],
  ["EMR Integration", "Fragile generic webhooks", "Direct cloud REST & bridge EMR scheduling"],
  ["Ongoing Maintenance", "No dedicated engineering support", "Weekly logic upgrades & calibration"],
  ["Compliance & Legal", "You carry the HIPAA setup burden", "Executed BAA + HIPAA telephony infrastructure"],
];

export default function CustomPositioning() {
  return (
    <Section alt aria-labelledby="positioning-title">
      <SectionHead
        id="positioning-title"
        eyebrow="Why Pyrexx AI"
        title={<>Not just another tool. <br />A complete technical partner.</>}
      >
        Most AI tools hand you a dashboard and a manual. Pyrexx AI acts as your dedicated voice engineering partner—mapping your intake workflows, building your agent, integrating your EMR, and calibrating every edge case within 14 business days.
      </SectionHead>
      <div className="table-card table-card--stack" data-reveal>
        <table>
          <thead>
            <tr>
              <th scope="col">Feature</th>
              <th scope="col">DIY Voice AI Software</th>
              <th scope="col">Pyrexx AI</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([feature, diy, us]) => (
              <tr key={feature}>
                <td>{feature}</td>
                <td data-label="DIY Voice AI Software">{diy}</td>
                <td data-label="Pyrexx AI">{us}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}