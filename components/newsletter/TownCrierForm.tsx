"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Loader2, Mail, Mic, Sparkles } from "lucide-react";
import { getSpecialtyVaultPreview } from "@/lib/newsletter/vault-content";

const SPECIALTIES = [
  "MedSpa / Aesthetics",
  "Dental Clinic",
  "Cosmetic Dentistry",
  "Orthodontics & Clear Aligners",
  "Dermatology",
  "Chiropractic",
  "Physical Therapy & Sports Rehab",
  "Therapy & Behavioral Health",
  "Audiology & Hearing Aid",
  "Medical Weight Loss (GLP-1)",
  "Hormone Replacement Therapy (HRT)",
  "Other Private Practice",
] as const;

interface TownCrierFormProps {
  initialEmail?: string;
  initialResumeToken?: string | null;
  initialStep?: 1 | 2 | 3;
  onSuccess?: () => void;
  compact?: boolean;
}

export default function TownCrierForm({
  initialEmail = "",
  initialResumeToken = null,
  initialStep = 1,
  onSuccess,
  compact = false,
}: TownCrierFormProps) {
  const [step, setStep] = useState<1 | 2 | 3>(initialStep);
  const [email, setEmail] = useState(initialEmail);
  const [resumeToken, setResumeToken] = useState<string | null>(initialResumeToken);

  const [name, setName] = useState("");
  const [clinicName, setClinicName] = useState("");
  const [specialty, setSpecialty] = useState<string>("MedSpa / Aesthetics");
  const [phone, setPhone] = useState("");
  const [phoneConsent, setPhoneConsent] = useState(false);

  const [matchedDemoSlug, setMatchedDemoSlug] = useState<string>("luxe-medspa");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialEmail) setEmail(initialEmail);
    if (initialResumeToken) setResumeToken(initialResumeToken);
    if (initialStep) setStep(initialStep);
  }, [initialEmail, initialResumeToken, initialStep]);

  async function submitStep1(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/newsletter/capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json) {
        setError(json?.error || "Please enter a valid work email.");
        return;
      }

      if (json.alreadySent) {
        if (json.matchedDemoSlug) setMatchedDemoSlug(String(json.matchedDemoSlug));
        setStep(3);
        onSuccess?.();
        return;
      }

      setResumeToken(json.resumeToken || null);
      setStep(2);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function submitStep2(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/newsletter/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          resumeToken: resumeToken || undefined,
          name,
          clinicName,
          specialty,
          phone,
          phoneConsent,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json) {
        setError(json?.error || "Could not complete your request.");
        return;
      }

      const fallbackPreview = getSpecialtyVaultPreview(specialty);
      setMatchedDemoSlug(String(json.matchedDemoSlug || fallbackPreview.demoSlug));

      try {
        localStorage.setItem("pyrexx_kit_unlocked", "1");
      } catch {
        /* ignore */
      }

      setStep(3);
      onSuccess?.();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (step === 3) {
    const preview = getSpecialtyVaultPreview(specialty);
    const demoSlug = matchedDemoSlug || preview.demoSlug;

    return (
      <div className="success-state" role="status" style={{ padding: compact ? "8px 0" : "12px 0", textAlign: "left" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
          <div className="icon-tile icon-tile--green" style={{ margin: 0, width: 40, height: 40 }}>
            <CheckCircle2 className="icon" aria-hidden="true" />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: 17 }}>Your 5-Minute Call-Capture Vault Is On Its Way!</h3>
            <p style={{ margin: 0, fontSize: 12.5 }}>
              Sent to <strong>{email}</strong> (arrives in under 60 seconds).
            </p>
          </div>
        </div>

        <div
          style={{
            padding: "12px 14px",
            borderRadius: 12,
            background: "var(--tint)",
            borderLeft: "3px solid var(--brand)",
            marginBottom: 14,
            fontSize: 13,
          }}
        >
          <span className="eyebrow" style={{ marginBottom: 4 }}>
            Instant Preview · {preview.scriptTitle}
          </span>
          <p style={{ margin: 0, color: "var(--ink)", fontSize: 13 }}>{preview.scriptText}</p>
        </div>

        <div style={{ display: "grid", gap: 8 }}>
          <Link href={`/demo/${demoSlug}`} className="btn btn--primary btn--block">
            <Mic className="icon" style={{ width: 15, height: 15 }} aria-hidden="true" />
            Hear {preview.label} AI Handle This Live &rarr;
          </Link>
          <Link href="/book-demo" className="btn btn--ghost btn--block">
            Book Free 15-Min Missed-Call Audit
          </Link>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <form className="form" onSubmit={submitStep2}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
          <span className="tag">Almost Done · Tailoring Your Scripts</span>
          <span style={{ fontSize: 12, color: "var(--muted)" }}>{email}</span>
        </div>

        <p style={{ margin: 0, fontSize: 13.5, color: "var(--muted)" }}>
          Tell us your specialty so we send the exact price-shopper scripts, call-leak scorecard &amp; live AI voice preview to your inbox:
        </p>

        <div className="form__row form__row--2">
          <label>
            Full Name *
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Maria Rodriguez"
              autoComplete="name"
            />
          </label>
          <label>
            Clinic / Practice Name *
            <input
              type="text"
              required
              value={clinicName}
              onChange={(e) => setClinicName(e.target.value)}
              placeholder="Radiance MedSpa"
              autoComplete="organization"
            />
          </label>
        </div>

        <div className="form__row form__row--2">
          <label>
            Practice Specialty *
            <select value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
              {SPECIALTIES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label>
            Mobile / Direct Line <span style={{ fontWeight: 400, color: "var(--muted)" }}>(Optional)</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (!e.target.value.trim()) setPhoneConsent(false);
              }}
              placeholder="+1 (555) 000-0000"
              autoComplete="tel"
            />
          </label>
        </div>

        {phone.trim().length > 0 && (
          <label
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
              fontWeight: 400,
              fontSize: 12,
              color: "var(--muted)",
              padding: "10px 12px",
              borderRadius: 12,
              background: "var(--bg-alt)",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={phoneConsent}
              onChange={(e) => setPhoneConsent(e.target.checked)}
              style={{ width: 16, height: 16, marginTop: 2, accentColor: "var(--brand)", flexShrink: 0 }}
            />
            <span>
              Yes, Pyrexx AI may call or text me at this number regarding specialty AI receptionists, live demo walkthroughs, and special subscription offers.{" "}
              <em>(Optional — consent is not required to receive the Vault.)</em>
            </span>
          </label>
        )}

        {error && (
          <p className="form-status form-status--error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="icon" style={{ animation: "spin 1s linear infinite" }} aria-hidden="true" /> Tailoring Vault...
            </>
          ) : (
            <>
              <Sparkles className="icon" aria-hidden="true" /> Unlock &amp; Send My Specialty Vault &rarr;
            </>
          )}
        </button>
      </form>
    );
  }

  return (
    <form className="form" onSubmit={submitStep1}>
      <div className="form__row" style={{ gridTemplateColumns: compact ? "1fr" : "1fr auto", alignItems: "end" }}>
        <label style={{ margin: 0 }}>
          Clinic Work Email *
          <div style={{ position: "relative" }}>
            <Mail
              className="icon"
              aria-hidden="true"
              style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--muted)", width: 16, height: 16 }}
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@yourclinic.com"
              autoComplete="email"
              style={{ paddingLeft: 40 }}
            />
          </div>
        </label>
        <button type="submit" className="btn btn--primary btn--lg" disabled={loading} style={compact ? { width: "100%" } : undefined}>
          {loading ? (
            <>
              <Loader2 className="icon" style={{ animation: "spin 1s linear infinite" }} aria-hidden="true" /> Preparing...
            </>
          ) : (
            <>
              Send My Free Scripts <ArrowRight className="icon" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
      {error && (
        <p className="form-status form-status--error" role="alert">
          {error}
        </p>
      )}
      <p style={{ margin: 0, fontSize: 12, color: "var(--muted)" }}>
        Takes 15 seconds &middot; Copy-paste scripts usable today &middot; 1-click unsubscribe anytime
      </p>
    </form>
  );
}