"use client";

import { useEffect, useRef, useState } from "react";
import { useConversation } from "@elevenlabs/react";
import { Loader2, Mic, MicOff, PhoneOff } from "lucide-react";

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

export default function ElevenLabsVoiceBar({
  chatContext,
  onTranscript,
  onEnd,
  onErrorNotice,
}: ElevenLabsVoiceBarProps) {
  const [micMuted, setMicMuted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(120);
  const [connecting, setConnecting] = useState(true);
  const startedRef = useRef(false);

  const conversation = useConversation({
    micMuted,
    onConnect: () => setConnecting(false),
    onDisconnect: () => {
      onEnd();
    },
    onMessage: (payload) => {
      const msg = payload as { message?: string; source?: string; role?: string };
      const text = msg?.message?.trim();
      if (!text) return;
      const speaker = msg.source === "user" || msg.role === "user" ? "user" : "ai";
      onTranscript(speaker, text);
    },
    onError: (err) => {
      const message = typeof err === "string" ? err : (err as Error)?.message || "Voice connection interrupted.";
      onErrorNotice(message);
      onEnd();
    },
  });

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    let active = true;

    async function bootVoice() {
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });

        const res = await fetch("/api/voice/signed-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "concierge",
            chatContext,
          }),
        });
        const json = await res.json();
        if (!res.ok || !json.signedUrl) {
          throw new Error(json.error || "Voice channel unavailable.");
        }

        if (!active) return;
        setSecondsLeft(Number(json.maxDurationSeconds || 120));

        await conversation.startSession({
          signedUrl: json.signedUrl,
          connectionType: "websocket",
          dynamicVariables: json.dynamicVariables,
        });
      } catch (err) {
        const msg =
          err instanceof Error && err.name === "NotAllowedError"
            ? "Microphone access was denied. Enable mic permissions in your browser or continue via text chat."
            : err instanceof Error
            ? err.message
            : "Could not start voice session.";
        if (active) {
          onErrorNotice(msg);
          onEnd();
        }
      }
    }

    void bootVoice();

    return () => {
      active = false;
      safeEndSession(() => conversation.endSession());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (connecting) return;
    if (secondsLeft <= 0) {
      safeEndSession(() => conversation.endSession());
      onEnd();
      return;
    }
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connecting, secondsLeft]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="voice-bar" role="region" aria-label="Live AI Voice Controls">
      <div className="voice-bar__status">
        {connecting || conversation.status === "connecting" ? (
          <>
            <Loader2 className="icon" style={{ animation: "spin 1s linear infinite", color: "var(--brand-ink)" }} aria-hidden="true" />
            <span>Connecting ElevenLabs Voice…</span>
          </>
        ) : (
          <>
            <i className={`live-dot ${conversation.isSpeaking ? "voice-bar__pulse" : ""}`} aria-hidden="true" />
            <span>{conversation.isSpeaking ? "Pyrexx AI Speaking" : "Listening…"}</span>
            <time style={{ marginLeft: "auto", fontSize: 11.5, color: "var(--muted)", fontVariantNumeric: "tabular-nums" }}>
              {mm}:{ss}
            </time>
          </>
        )}
      </div>

      <div style={{ display: "flex", gap: 6 }}>
        <button
          type="button"
          onClick={() => setMicMuted((m) => !m)}
          className="icon-btn"
          aria-label={micMuted ? "Unmute microphone" : "Mute microphone"}
          title={micMuted ? "Unmute" : "Mute"}
        >
          {micMuted ? <MicOff className="icon" style={{ color: "#dc2626" }} /> : <Mic className="icon" />}
        </button>
        <button
          type="button"
          onClick={() => {
            safeEndSession(() => conversation.endSession());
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