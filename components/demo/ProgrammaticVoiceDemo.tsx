"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ConversationProvider,
  useConversationControls,
  useConversationInput,
  useConversationMode,
  useConversationStatus,
} from "@elevenlabs/react";
import {
  Building2,
  CheckCircle2,
  Clock,
  Loader2,
  Mic,
  MicOff,
  PhoneOff,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import type { DemoProspectProfile } from "@/lib/demo/prospects";
import { ELEVENLABS_WORKLET_PATHS } from "@/lib/voice/worklet-paths";
import { APP_SIGNUP_HREF, BOOK_DEMO_HREF } from "@/lib/site";

interface TranscriptLine {
  id: string;
  role: "user" | "ai";
  text: string;
}

function safeEndSession(endFn: () => unknown) {
  try {
    const res = endFn();
    if (res && typeof (res as { catch?: unknown }).catch === "function") {
      (res as Promise<unknown>).catch(() => {});
    }
  } catch {
    /* ignore */
  }
}

function ProgrammaticVoiceStage({
  profile,
  lines,
  connecting,
  active,
  error,
  onStartConnecting,
  onClearLines,
  onSetActive,
  onSetError,
}: {
  profile: DemoProspectProfile;
  lines: TranscriptLine[];
  connecting: boolean;
  active: boolean;
  error: string | null;
  onStartConnecting: (val: boolean) => void;
  onClearLines: () => void;
  onSetActive: (val: boolean) => void;
  onSetError: (msg: string | null) => void;
}) {
  const { startSession, endSession } = useConversationControls();
  const { status } = useConversationStatus();
  const { isSpeaking } = useConversationMode();
  const { isMuted, setMuted } = useConversationInput();

  const [secondsLeft, setSecondsLeft] = useState(90);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [lines]);

  useEffect(() => {
    if (!active) return;
    if (secondsLeft <= 0) {
      safeEndSession(() => endSession());
      onSetActive(false);
      return;
    }
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, secondsLeft]);

  useEffect(() => {
    return () => {
      safeEndSession(() => endSession());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function startDemoCall() {
    onSetError(null);
    onStartConnecting(true);
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });

      const res = await fetch("/api/voice/signed-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "demo",
          slug: profile.slug,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.signedUrl) {
        throw new Error(json.error || "Unable to connect demo call.");
      }

      onClearLines();
      setSecondsLeft(Number(json.maxDurationSeconds || 90));

      const sessionOptions = {
        signedUrl: json.signedUrl,
        connectionType: "websocket" as const,
        dynamicVariables: json.dynamicVariables,
        ...(ELEVENLABS_WORKLET_PATHS ? { workletPaths: ELEVENLABS_WORKLET_PATHS } : {}),
      };

      await startSession(sessionOptions as Parameters<typeof startSession>[0]);
    } catch (err) {
      onStartConnecting(false);
      onSetActive(false);
      onSetError(
        err instanceof Error && err.name === "NotAllowedError"
          ? "Please allow microphone permissions in your browser to audition the AI receptionist."
          : err instanceof Error
          ? err.message
          : "Could not start demo call."
      );
    }
  }

  function endDemoCall() {
    safeEndSession(() => endSession());
    onSetActive(false);
  }

  const isLive = active || status === "connected";

  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="panel-head" style={{ marginBottom: 0 }}>
        <div>
          <h3>Live Browser Voice Audition</h3>
          <span style={{ fontSize: 12, color: "var(--muted)" }}>
            Powered by ElevenLabs Conversational Voice
          </span>
        </div>
        {isLive && (
          <span className="tag tag--ok">
            <i className="live-dot" style={{ width: 8, height: 8 }} aria-hidden="true" /> {secondsLeft}s
          </span>
        )}
      </div>

      {!isLive ? (
        <div style={{ textAlign: "center", padding: "28px 12px", borderRadius: 14, background: "var(--bg-alt)" }}>
          <div className="icon-tile" style={{ width: 56, height: 56, borderRadius: "50%", margin: "0 auto 14px" }}>
            {connecting || status === "connecting" ? (
              <Loader2 className="icon" style={{ width: 24, height: 24, animation: "spin 1s linear infinite" }} />
            ) : (
              <Mic className="icon" style={{ width: 24, height: 24 }} />
            )}
          </div>
          <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>
            {connecting || status === "connecting"
              ? `Connecting to ${profile.clinicName}'s AI…`
              : "Tap below and speak as a prospective patient"}
          </p>
          <button
            type="button"
            onClick={startDemoCall}
            disabled={connecting || status === "connecting"}
            className="btn btn--primary btn--lg"
          >
            {connecting || status === "connecting"
              ? "Connecting Microphone…"
              : `Test ${profile.clinicName} AI Now`}
          </button>
          <p style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 10 }}>
            Interactive simulation (90s audition cap). Do not share real patient PHI.
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 14px",
              borderRadius: 12,
              background: "var(--tint)",
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600, fontSize: 13.5 }}>
              <CheckCircle2 className="icon" style={{ color: "var(--green-ink)" }} aria-hidden="true" />
              {isSpeaking ? `${profile.clinicName} AI is speaking…` : "Listening — go ahead and speak"}
            </span>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                type="button"
                onClick={() => setMuted(!isMuted)}
                className="icon-btn"
                aria-label={isMuted ? "Unmute mic" : "Mute mic"}
              >
                {isMuted ? <MicOff className="icon" style={{ color: "#dc2626" }} /> : <Mic className="icon" />}
              </button>
              <button
                type="button"
                onClick={endDemoCall}
                className="btn btn--primary"
                style={{ height: 36, padding: "0 14px", background: "#dc2626" }}
              >
                <PhoneOff className="icon" style={{ width: 14, height: 14 }} /> End
              </button>
            </div>
          </div>

          <div
            ref={logRef}
            className="transcript"
            style={{ maxHeight: 280, overflowY: "auto", padding: 12, borderRadius: 12, background: "var(--bg-alt)" }}
          >
            {lines.length === 0 ? (
              <p style={{ margin: 0, fontSize: 13, color: "var(--muted)" }}>Waiting for greeting…</p>
            ) : (
              lines.map((l) => (
                <div
                  key={l.id}
                  className={`bubble ${l.role === "ai" ? "bubble--out" : "bubble--in"}`}
                  style={{ maxWidth: "88%", fontSize: 13 }}
                >
                  {l.text}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {error && (
        <p className="form-status form-status--error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function ProgrammaticVoiceDemo({ profile }: { profile: DemoProspectProfile }) {
  const [lines, setLines] = useState<TranscriptLine[]>([]);
  const [connecting, setConnecting] = useState(false);
  const [active, setActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="split" style={{ alignItems: "start" }}>
      <div className="stack">
        <div className="card">
          <span className="tag tag--ok" style={{ marginBottom: 12 }}>
            <ShieldCheck className="icon" style={{ width: 13, height: 13 }} aria-hidden="true" /> Simulation · Public Clinic Info Only
          </span>
          <h2 style={{ fontSize: 20, marginBottom: 8 }}>What This Agent Knows About {profile.clinicName}</h2>
          <p style={{ color: "var(--muted)", fontSize: 13.5, marginBottom: 16 }}>
            We built this live voice prototype specifically for your practice. Press the button on the right and speak naturally—ask about bookings, accepted insurance, or urgent care triage.
          </p>
          <div className="row-line">
            <span><Building2 style={{ width: 14, display: "inline", marginRight: 6 }} />Specialty</span>
            <b>{profile.specialty}</b>
          </div>
          <div className="row-line">
            <span><Clock style={{ width: 14, display: "inline", marginRight: 6 }} />Hours Loaded</span>
            <b>{profile.hours}</b>
          </div>
          <div style={{ marginTop: 14 }}>
            <span className="eyebrow" style={{ marginBottom: 6 }}>Clinicians / Services Loaded</span>
            <ul className="check-list" style={{ marginTop: 0 }}>
              {profile.providers.map((p) => (
                <li key={p}>
                  <Stethoscope className="icon" style={{ color: "var(--brand-ink)" }} aria-hidden="true" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
          <div style={{ marginTop: 14 }}>
            <span className="eyebrow" style={{ marginBottom: 6 }}>Coverage &amp; Payment Rules</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {profile.insurances.map((ins) => (
                <span key={ins} className="tag tag--muted">{ins}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="callout">
          <div>
            <span className="eyebrow">14-Business-Day Deployment</span>
            <h3>Ready to deploy on your real clinic line?</h3>
            <p>
              Keep your existing VoIP number. Overflow ($1,000/mo) or Full-Time ($1,500/mo) + $1,000 setup, with Database Reactivation included free.
            </p>
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            <Link href={BOOK_DEMO_HREF} className="btn btn--primary">
              Book 15-Min Setup Call &rarr;
            </Link>
            <a href={APP_SIGNUP_HREF} className="btn btn--inverse">
              Start Self-Serve Setup
            </a>
          </div>
        </div>
      </div>

      <ConversationProvider
        onConnect={() => {
          setConnecting(false);
          setActive(true);
        }}
        onDisconnect={() => {
          setConnecting(false);
          setActive(false);
        }}
        onMessage={(payload: unknown) => {
          const msg = payload as { message?: string; source?: string; role?: string };
          const text = msg?.message?.trim();
          if (!text) return;
          const role = msg.source === "user" || msg.role === "user" ? "user" : "ai";
          setLines((prev) => [...prev, { id: crypto.randomUUID(), role, text }]);
        }}
        onError={(err: unknown) => {
          setConnecting(false);
          setActive(false);
          setError(
            typeof err === "string"
              ? err
              : (err as Error)?.message || "Voice connection interrupted."
          );
        }}
      >
        <ProgrammaticVoiceStage
          profile={profile}
          lines={lines}
          connecting={connecting}
          active={active}
          error={error}
          onStartConnecting={setConnecting}
          onClearLines={() => setLines([])}
          onSetActive={setActive}
          onSetError={setError}
        />
      </ConversationProvider>
    </div>
  );
}