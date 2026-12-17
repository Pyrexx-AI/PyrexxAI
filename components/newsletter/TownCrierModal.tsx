"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Sparkles, X } from "lucide-react";
import TownCrierForm from "@/components/newsletter/TownCrierForm";

const DISMISS_KEY = "pyrexx_tc_dismissed_at";
const UNLOCKED_KEY = "pyrexx_kit_unlocked";
const SUPPRESSED_PREFIXES = ["/book-demo", "/contact", "/dashboard", "/demo", "/knowledgebase", "/privacy-policy", "/terms-of-service"];
const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

export default function TownCrierModal() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const kitResumeToken = searchParams.get("kit_resume");

  const [open, setOpen] = useState(false);
  const [resumeEmail, setResumeEmail] = useState("");
  const [resumeStep, setResumeStep] = useState<1 | 2 | 3>(1);

  useEffect(() => {
    const onManualOpen = () => {
      setOpen(true);
    };
    window.addEventListener("pyrexx:open-vault-modal", onManualOpen);
    return () => window.removeEventListener("pyrexx:open-vault-modal", onManualOpen);
  }, []);

  useEffect(() => {
    if (!kitResumeToken) return;
    let cancelled = false;

    fetch(`/api/newsletter/resume?token=${encodeURIComponent(kitResumeToken)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { valid?: boolean; email?: string; kitDispatched?: boolean } | null) => {
        if (cancelled || !data?.valid || !data.email) return;
        setResumeEmail(data.email);
        setResumeStep(data.kitDispatched ? 3 : 2);
        setOpen(true);
      })
      .catch(() => {
        /* ignore */
      });

    return () => {
      cancelled = true;
    };
  }, [kitResumeToken]);

  useEffect(() => {
    if (kitResumeToken) return;
    if (SUPPRESSED_PREFIXES.some((p) => pathname.startsWith(p))) return;

    try {
      if (localStorage.getItem(UNLOCKED_KEY)) return;
      const lastDismissed = Number(localStorage.getItem(DISMISS_KEY) || "0");
      if (lastDismissed && Date.now() - lastDismissed < FOURTEEN_DAYS_MS) return;
    } catch {
      return;
    }

    const startTime = Date.now();
    let triggered = false;

    const triggerIfAllowed = () => {
      if (triggered) return;
      const chatPanel = document.getElementById("chat-panel");
      if (chatPanel && !chatPanel.hidden) return;
      triggered = true;
      setOpen(true);
    };

    const onMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 12 && Date.now() - startTime >= 15_000) {
        triggerIfAllowed();
      }
    };

    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable > 300 && window.scrollY / scrollable >= 0.58 && Date.now() - startTime >= 12_000) {
        triggerIfAllowed();
      }
    };

    const dwellTimer = setTimeout(triggerIfAllowed, 42_000);

    document.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      clearTimeout(dwellTimer);
      document.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname, kitResumeToken]);

  function closeModal() {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tc-modal-title"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 95,
        display: "grid",
        placeItems: "center",
        padding: 16,
        background: "rgba(11, 18, 32, 0.55)",
        backdropFilter: "blur(6px)",
      }}
      onClick={closeModal}
    >
      <div
        className="card"
        style={{ width: "100%", maxWidth: 500, padding: "clamp(20px, 4vw, 30px)", position: "relative" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeModal}
          aria-label="Close newsletter modal"
          className="icon-btn"
          style={{ position: "absolute", top: 14, right: 14 }}
        >
          <X className="icon" aria-hidden="true" />
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <span className="tag">
            <Sparkles style={{ width: 12, height: 12 }} aria-hidden="true" /> Free 5-Min Tool &middot; Private Practice Clinics
          </span>
        </div>

        <h2 id="tc-modal-title" style={{ fontSize: "clamp(20px, 3vw, 25px)", marginBottom: 8, paddingRight: 32 }}>
          Turn Price-Shoppers &amp; Missed Rings Into{" "}
          <span className="text-gradient">Booked Patients Today.</span>
        </h2>
        <p style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 18 }}>
          Download <strong>The Clinic Owner&apos;s 5-Minute Call-Capture Vault</strong> &mdash; 6 word-for-word front-desk scripts, a 2-minute call-leak scorecard, and our 7-point HIPAA phone audit + 60-second daily clinic briefs.
        </p>

        <TownCrierForm
          compact
          initialEmail={resumeEmail}
          initialResumeToken={kitResumeToken}
          initialStep={resumeStep}
        />
      </div>
    </div>
  );
}