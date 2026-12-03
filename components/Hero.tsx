import { Clock, Server, Shield } from "lucide-react";
import HeroInteractive from "@/components/home/HeroInteractive";

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="wrap">
        <HeroInteractive />
        <div className="trust-row">
          <span>
            <Shield className="icon" style={{ color: "var(--green-ink)" }} aria-hidden="true" />
            HIPAA Compliant (BAA Provided)
          </span>
          <span>
            <Server className="icon" style={{ color: "var(--brand-ink)" }} aria-hidden="true" />
            Cloud &amp; On-Prem EMR Integration
          </span>
          <span>
            <Clock className="icon" style={{ color: "var(--violet)" }} aria-hidden="true" />
            14-Business-Day Deployment
          </span>
        </div>
      </div>
    </section>
  );
}