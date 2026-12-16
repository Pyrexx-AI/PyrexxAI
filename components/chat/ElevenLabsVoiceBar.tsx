"use client";

import { useEffect, useState } from "react";
import {
  ConversationProvider,
  useConversationControls,
  useConversationInput,
  useConversationMode,
  useConversationStatus,
} from "@elevenlabs/react";
import { Loader2, Mic, MicOff, PhoneOff } from "lucide-react";
import { ELEVENLABS_WORKLET_PATHS } from "@/lib/voice/worklet-paths";

interface ElevenLabsVoiceBarProps {
  chatContext: string;
  onTranscript: (role: "user" | "ai", text: string) => void;
  onEnd: () => void;
  onErrorNotice: (msg: string) => void;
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

function VoiceBarInner({
  chatContext,
  connecting,
  onEnd,
  onErrorNotice,
  onClearConnecting,
}: {
  chatContext: string;
  connecting: boolean;
  onEnd: () => void;
  onErrorNotice: (msg: string) => void;
  onClearConnecting: () => void;
}) {
  const { startSession, endSession } = useConversationControls();
  const { status } = useConversationStatus();
  const { isSpeaking } = useConversationMode();
  const { isMuted, setMuted } = useConversationInput();

  const [secondsLeft, setSecondsLeft] = useState(120);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function bootVoice() {
      try {
        const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStream.getTracks().forEach((track) => track.stop());
        if (!active) return;

        const res = await fetch("/api/voice/signed-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "concierge",
            chatContext,
          }),
          signal: controller.signal,
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.signedUrl) {
          throw new Error(json?.error || "Voice channel unavailable.");
        }

        if (!active) return;
        setSecondsLeft(Number(json.maxDurationSeconds || 120));

        const sessionOptions = {
          signedUrl: json.signedUrl,
          connectionType: "websocket" as const,
          dynamicVariables: json.dynamicVariables,
          ...(ELEVENLABS_WORKLET_PATHS ? { workletPaths: ELEVENLABS_WORKLET_PATHS } : {}),
        };

        await startSession(sessionOptions as Parameters<typeof startSession>[0]);
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        const msg =
          err instanceof Error && err.name === "NotAllowedError"
            ? "Microphone access was denied. Enable mic permissions in your browser or continue via text chat."
            : err instanceof Error
            ? err.message
            : "Could not start voice session.";
        if (active) {
          onClearConnecting();
          onErrorNotice(msg);
          onEnd();
        }
      }
    }

    void bootVoice();

    return () => {
      active = false;
      controller.abort();
      safeEndSession(() => endSession());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (connecting || status !== "connected") return;
    if (secondsLeft <= 0) {
      safeEndSession(() => endSession());
      onEnd();
      return;
    }
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connecting, status, secondsLeft]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="voice-bar" role="region" aria-label="Live AI Voice Controls">
      <div className="voice-bar__status">
        {connecting || status === "connecting" ? (
          <>
            <Loader2
              className="icon"
              style={{ animation: "spin 1s linear infinite", color: "var(--brand-ink)" }}
              aria-hidden="true"
            />
            <span>Connecting ElevenLabs Voice…</span>
          </>
        ) : (
          <>
            <i className={`live-dot ${isSpeaking ? "voice-bar__pulse" : ""}`} aria-hidden="true" />
            <span>{isSpeaking ? "Pyrexx AI Speaking" : "Listening…"}</span>
            <time
              style={{
                marginLeft: "auto",
                fontSize: 11.5,
                color: "var(--muted)",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {mm}:{ss}
            </time>
          </>
        )}
      </div>

      <div style={{ display: "flex", gap: 6 }}>
        <button
          type="button"
          onClick={() => setMuted(!isMuted)}
          className="icon-btn"
          aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
          title={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? <MicOff className="icon" style={{ color: "#dc2626" }} /> : <Mic className="icon" />}
        </button>
        <button
          type="button"
          onClick={() => {
            safeEndSession(() => endSession());
            onEnd();
          }}
          className="btn btn--primary"
          style={{ height: 36, padding: "0 14px", background: "#dc2626", fontSize: 12.5 }}
        >
          <PhoneOff className="icon" style={{ width: 14, height: 14 }} aria-hidden="true" /> End Voice
        </button>
      </div>
    </div>
  );
}

export default function ElevenLabsVoiceBar({
  chatContext,
  onTranscript,
  onEnd,
  onErrorNotice,
}: ElevenLabsVoiceBarProps) {
  const [connecting, setConnecting] = useState(true);

  return (
    <ConversationProvider
      onConnect={() => setConnecting(false)}
      onDisconnect={() => {
        setConnecting(false);
        onEnd();
      }}
      onMessage={(payload: unknown) => {
        const msg = payload as { message?: string; source?: string; role?: string };
        const text = msg?.message?.trim();
        if (!text) return;
        const speaker = msg.source === "user" || msg.role === "user" ? "user" : "ai";
        onTranscript(speaker, text);
      }}
      onError={(err: unknown) => {
        setConnecting(false);
        const message =
          typeof err === "string"
            ? err
            : (err as Error)?.message || "Voice connection interrupted.";
        onErrorNotice(message);
        onEnd();
      }}
    >
      <VoiceBarInner
        chatContext={chatContext}
        connecting={connecting}
        onEnd={onEnd}
        onErrorNotice={onErrorNotice}
        onClearConnecting={() => setConnecting(false)}
      />
    </ConversationProvider>
  );
}