"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, Mic, PhoneForwarded, ShieldCheck } from "lucide-react";
import PhoneMockup from "@/components/home/PhoneMockup";
import { HERO_TONES, VERTICAL_SPECIALTIES } from "@/lib/content/verticals";
import { APP_SIGNUP_HREF, BOOK_DEMO_HREF } from "@/lib/site";

export default function HeroInteractive() {
  const [toneIdx, setToneIdx] = useState(0);
  const [specIdx, setSpecIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      setToneIdx((i) => (i + 1) % HERO_TONES.length);
    }, 5200);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      setSpecIdx((i) => (i + 1) % VERTICAL_SPECIALTIES.length);
    }, 3200);
    return () => clearInterval(t);
  }, [paused]);

  const activeSpecialty = VERTICAL_SPECIALTIES[specIdx];

  return (
    <div className="hero__grid">
      <span className="eyebrow hero__eyebrow">Private Practice Healthcare &amp; Wellness</span>

      <div
        className="hero__copy"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <h1 id="hero-title" className="hero__h1" aria-live="off">
          <span className="hero-dial-stack">
            <span className="hero-dial-window hero-dial-window--tone">
              <span
                className="hero-dial-track"
                style={{ transform: `translateY(-${toneIdx * 100}%)` }}
              >
                {HERO_TONES.map((tone, idx) => (
                  <span
                    key={tone}
                    className="hero-dial-item text-gradient"
                    aria-hidden={idx !== toneIdx}
                  >
                    {tone}
                  </span>
                ))}
              </span>
            </span>

            <span className="hero-dial-static"> AI Receptionist for Your </span>

            <span className="hero-dial-window hero-dial-window--clinic">
              <span
                className="hero-dial-track"
                style={{ transform: `translateY(-${specIdx * 100}%)` }}
              >
                {VERTICAL_SPECIALTIES.map((s, idx) => (
                  <span
                    key={s.id}
                    className="hero-dial-item text-gradient"
                    aria-hidden={idx !== specIdx}
                  >
                    {s.dialLabel}
                  </span>
                ))}
              </span>
            </span>

            <span className="hero-dial-static"> Clinic.</span>
          </span>
        </h1>

        <p className="hero__lead">
          Stop losing 38% of patient calls to voicemail. Answer 24/7, handle insurance FAQs, and book straight into your EMR.
        </p>

        <div className="hero__cta">
          <Link href={BOOK_DEMO_HREF} className="btn btn--primary">
            Book a Free Demo &rarr;
          </Link>
          <a href={APP_SIGNUP_HREF} className="btn btn--ghost">
            Get Started Now
          </a>
          <Link href={`/demo/${activeSpecialty.demoSlug}`} className="btn btn--ghost" style={{ gap: 6 }}>
            <Mic className="icon" style={{ width: 14, height: 14, color: "var(--brand-ink)" }} aria-hidden="true" />
            Test {activeSpecialty.pillLabel} AI
          </Link>
        </div>

        <div className="pain-pills" aria-label="Core capabilities">
          <Link href={`/demo/${activeSpecialty.demoSlug}`} className="pain-pill">
            <PhoneForwarded className="icon" aria-hidden="true" />
            Human Voice + 1-Tap Staff Handoff
          </Link>
          <Link href="/dashboard" className="pain-pill">
            <BarChart3 className="icon" aria-hidden="true" />
            Live Call &amp; Intent Analytics
          </Link>
          <Link href="/hipaa-compliance" className="pain-pill">
            <ShieldCheck className="icon" aria-hidden="true" />
            Signed HIPAA BAA + 2-Way EMR
          </Link>
        </div>

        <button
          type="button"
          className="hero-vault-link"
          onClick={() => window.dispatchEvent(new CustomEvent("pyrexx:open-vault-modal"))}
        >
          Still evaluating? <strong>Get our 6 free clinic call scripts &amp; 2-min audit &rarr;</strong>
        </button>
      </div>

      <PhoneMockup specialty={activeSpecialty} />
    </div>
  );
}