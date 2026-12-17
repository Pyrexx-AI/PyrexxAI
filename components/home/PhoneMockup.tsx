"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Mic } from "lucide-react";
import { VERTICAL_SPECIALTIES, type VerticalSpecialty } from "@/lib/content/verticals";

function CallTimer() {
  const [seconds, setSeconds] = useState(42);
  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  return <time>{`${mm}:${ss}`}</time>;
}

const BARS = [3, 7, 4.5, 8.5, 3, 6, 4];

export default function PhoneMockup({
  specialty = VERTICAL_SPECIALTIES[0],
}: {
  specialty?: VerticalSpecialty;
}) {
  const [mode, setMode] = useState<"call" | "message">("call");
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const start = () => {
    if (timer.current) clearInterval(timer.current);
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timer.current = setInterval(() => setMode((m) => (m === "call" ? "message" : "call")), 9000);
  };

  useEffect(() => {
    start();
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  const toggle = () => {
    setMode((m) => (m === "call" ? "message" : "call"));
    start();
  };

  return (
    <div className="phone-wrap">
      <button type="button" className="phone" onClick={toggle} aria-label="Switch between the AI call demo and the iMessage demo">
        <div className="phone__bezel">
          <div className="phone__screen">
            <i className="phone__island" />
            <div className="phone__status" aria-hidden="true">
              <span>9:41</span>
              <svg viewBox="0 0 40 10" fill="currentColor">
                <rect x="0" y="6" width="2.4" height="4" rx=".6" />
                <rect x="4" y="4" width="2.4" height="6" rx=".6" />
                <rect x="8" y="2" width="2.4" height="8" rx=".6" />
                <rect x="12" y="0" width="2.4" height="10" rx=".6" />
                <rect x="22" y=".5" width="16" height="9" rx="2.6" fill="none" stroke="currentColor" strokeWidth="1" opacity=".5" />
                <rect x="23.6" y="2.1" width="11" height="5.8" rx="1.4" />
              </svg>
            </div>

            <div className="phone-pane" data-active={mode === "call"}>
              <div className="call-head">
                <div className="avatar">{specialty.initials}</div>
                <div>
                  <b>{specialty.clinicSample}</b>
                  <span>
                    <i className="live-dot" />
                    Live Voice Agent &middot; <CallTimer />
                  </span>
                </div>
              </div>
              <div className="waveform" aria-hidden="true">
                {BARS.map((h, i) => (
                  <i key={i} style={{ height: `${h}cqw`, animationDelay: `${(i % 5) * 0.1}s` }} />
                ))}
              </div>
              <div className="bubble bubble--in" style={{ "--n": 1 } as React.CSSProperties}>
                <small>Caller {specialty.callerPhone}</small>&ldquo;{specialty.callerLine}&rdquo;
              </div>
              <div className="bubble bubble--out" style={{ "--n": 2 } as React.CSSProperties}>
                <small>Pyrexx AI Voice Agent</small>&ldquo;{specialty.aiReply}&rdquo;
              </div>
              <div className="sync-card bubble" style={{ "--n": 3 } as React.CSSProperties}>
                <CheckCircle2 aria-hidden="true" />
                <div>
                  <b>{specialty.syncTitle}</b>
                  <span>{specialty.syncDetail}</span>
                </div>
              </div>
            </div>

            <div className="phone-pane" data-active={mode === "message"}>
              <div className="call-head">
                <div className="avatar">{specialty.initials}</div>
                <div>
                  <b>{specialty.clinicSample}</b>
                  <span>
                    <i className="live-dot" />
                    Sub-60s Auto Reply
                  </span>
                </div>
              </div>
              <div className="bubble bubble--in" style={{ "--n": 1, marginTop: "2cqw" } as React.CSSProperties}>
                {specialty.smsPrompt}
              </div>
              <div className="bubble bubble--out" style={{ "--n": 2 } as React.CSSProperties}>
                {specialty.smsReply}
              </div>
              <div className="bubble bubble--in" style={{ "--n": 3 } as React.CSSProperties}>
                Yes please, let&apos;s book it!
              </div>
              <div className="bubble bubble--out" style={{ "--n": 4 } as React.CSSProperties}>
                Reserved! Confirmation sent to your phone.
              </div>
              <div className="composer">
                <span>iMessage</span>
                <i>&uarr;</i>
              </div>
            </div>
            <i className="home-bar" />
          </div>
        </div>
      </button>

      <p className="phone-hint" aria-hidden="true">
        Tap phone to toggle Live Call &harr; SMS ({mode === "call" ? "Call active" : "SMS active"})
      </p>

      <Link
        href={`/demo/${specialty.demoSlug}`}
        className="floating-chip floating-chip--a"
        title={`Test ${specialty.clinicSample} AI live`}
      >
        <Mic className="icon" style={{ color: "var(--brand-ink)" }} />
        <span>
          Hear {specialty.pillLabel} AI Live<small>{specialty.syncDetail}</small>
        </span>
      </Link>
      <span className="floating-chip floating-chip--b" aria-hidden="true">
        <CheckCircle2 className="icon" />
        <span>
          100% HIPAA Verified<small>Zero Model Training on PHI</small>
        </span>
      </span>
    </div>
  );
}