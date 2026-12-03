"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Mic } from "lucide-react";
import PhoneMockup from "@/components/home/PhoneMockup";
import { HERO_TONES, VERTICAL_SPECIALTIES } from "@/lib/content/verticals";
import { APP_SIGNUP_HREF, BOOK_DEMO_HREF } from "@/lib/site";

export default function HeroInteractive() {
  const [toneIdx, setToneIdx] = useState(0);
  const [specIdx, setSpecIdx] = useState(0);
  const [pinned, setPinned] = useState(false);
  const [paused, setPaused] = useState(false);

  // Staggered Tone Dial swap every 5.2s
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      setToneIdx((i) => (i + 1) % HERO_TONES.length);
    }, 5200);
    return () => clearInterval(t);
  }, []);

  // Clinic Vertical Dial auto-advance every 3.2s (pauses on hover or manual selection)
  useEffect(() => {
    if (pinned || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      setSpecIdx((i) => (i + 1) % VERTICAL_SPECIALTIES.length);
    }, 3200);
    return () => clearInterval(t);
  }, [pinned, paused]);

  const activeSpecialty = VERTICAL_SPECIALTIES[specIdx];

  function selectSpecialty(idx: number) {
    setSpecIdx(idx);
    setPinned(true);
  }

  return (
    <>
      <div className="hero__grid">
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <span className="eyebrow">Private Practice Healthcare &amp; Wellness</span>

          {/* Accessible static semantic H1 + Visual staggered vertical dials */}
          <h1 id="hero-title" className="hero__h1">
            <span className="sr-only">
              Sympathetic, Emotionally Intelligent AI Receptionist for Private Practice Healthcare and Wellness Clinics
            </span>
            <span aria-hidden="true" className="hero-dial-stack">
              <span className="hero-dial-window hero-dial-window--tone">
                <span
                  className="hero-dial-track"
                  style={{ transform: `translateY(-${toneIdx * 100}%)` }}
                >
                  {HERO_TONES.map((tone) => (
                    <span key={tone} className="hero-dial-item text-gradient">
                      {tone}
                    </span>
                  ))}
                </span>
              </span>

              <span className="hero-dial-static">AI Receptionist for Your</span>

              <span className="hero-dial-row">
                <span className="hero-dial-window hero-dial-window--clinic">
                  <span
                    className="hero-dial-track"
                    style={{ transform: `translateY(-${specIdx * 100}%)` }}
                  >
                    {VERTICAL_SPECIALTIES.map((s) => (
                      <span key={s.id} className="hero-dial-item text-gradient">
                        {s.dialLabel}
                      </span>
                    ))}
                  </span>
                </span>{" "}
                <span>Clinic.</span>
              </span>
            </span>
          </h1>

          <p className="hero__lead">
            38% of healthcare calls go unanswered. Pyrexx AI deploys lifelike AI voice receptionists that answer every call 24/7, navigate insurance FAQs, and book directly into your EMR—live in 14 business days.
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
        </div>

        <PhoneMockup specialty={activeSpecialty} />
      </div>

      {/* Option 3: Interactive 12-Specialty Pill Selector syncing Hero & Phone */}
      <div className="specialty-pills" role="group" aria-label="Preview AI Receptionist by clinic specialty">
        {VERTICAL_SPECIALTIES.map((spec, idx) => (
          <button
            key={spec.id}
            type="button"
            onClick={() => selectSpecialty(idx)}
            className="specialty-pill"
            aria-pressed={idx === specIdx}
          >
            {spec.pillLabel}
          </button>
        ))}
      </div>
    </>
  );
}