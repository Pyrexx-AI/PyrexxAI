"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, Mail, Sparkles } from "lucide-react";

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
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Please enter a valid work email.");
        return;
      }

      if (json.alreadySent) {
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
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not complete your request.");
        return;
      }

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
    return (
      <div className="success-state" role="status" style={{ padding: compact ? "12px 0" : "18px 0" }}>
        <div className="icon-tile icon-tile--green">
          <CheckCircle2 className="icon" aria-hidden="true" />
        </div>
        <h3>Your 2026 Call-Capture Kit is on the way!</h3>
        <p>
          Check <strong>{email}</strong> in the next 60 seconds for your scripts, missed-call math sheet, and HIPAA checklist — plus weekly briefs from <strong>The Open Line</strong>.
        </p>
      </div>
    );
  }

  if (step === 2) {
    return (
      <form className="form" onSubmit={submitStep2}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <span className="tag">Step 2 of 2 · Unlock Your Kit</span>
          <span style={{ fontSize: 12, color: "var(--muted)" }}>{email}</span>
        </div>

        <p style={{ margin: 0, fontSize: 13.5, color: "var(--muted)" }}>
          Tell us where to tailor your scripts &amp; benchmarks and we&apos;ll send your Kit straight to your inbox:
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
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Phone Number <span style={{ fontWeight: 400, color: "var(--muted)" }}>(Optional)</span>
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
              Yes, Pyrexx AI may call or text me at this number regarding personalized AI receptionists, live demo walkthroughs, and special subscription offers.{" "}
              <em>(Optional — consent is not required to receive the Kit.)</em>
            </span>
          </label>
        )}

        {error && <p className="form-status form-status--error" role="alert">{error}</p>}

        <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="icon" style={{ animation: "spin 1s linear infinite" }} aria-hidden="true" /> Sending Kit...
            </>
          ) : (
            <>
              <Sparkles className="icon" aria-hidden="true" /> Send My Free Kit Now &rarr;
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
          Work Email *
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
              placeholder="manager@yourclinic.com"
              autoComplete="email"
              style={{ paddingLeft: 40 }}
            />
          </div>
        </label>
        <button type="submit" className="btn btn--primary btn--lg" disabled={loading} style={compact ? { width: "100%" } : undefined}>
          {loading ? (
            <>
              <Loader2 className="icon" style={{ animation: "spin 1s linear infinite" }} aria-hidden="true" /> Saving...
            </>
          ) : (
            <>
              Continue to Unlock Kit <ArrowRight className="icon" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
      {error && <p className="form-status form-status--error" role="alert">{error}</p>}
      <p style={{ margin: 0, fontSize: 12, color: "var(--muted)" }}>
        Step 1 of 2 · Takes 15 seconds. Zero spam, 1-click unsubscribe anytime.
      </p>
    </form>
  );
}