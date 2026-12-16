"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { LifeBuoy, Mic, Send, X } from "lucide-react";
import { renderSafeMarkdown } from "@/components/chat/safe-markdown";

const ElevenLabsVoiceBar = dynamic(() => import("@/components/chat/ElevenLabsVoiceBar"), { ssr: false });

type Message = { id: string; role: "ai" | "user"; content: string };

class VoiceErrorBoundary extends React.Component<
  { onRecover: () => void; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { onRecover: () => void; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("[VoiceErrorBoundary]", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="voice-bar" role="alert">
          <span style={{ fontSize: 12.5, color: "#dc2626", fontWeight: 600 }}>
            Voice temporarily unavailable.
          </span>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              this.props.onRecover();
            }}
            className="btn btn--ghost"
            style={{ height: 32, fontSize: 12 }}
          >
            Switch to Text
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const GREETING: Message = {
  id: "greeting",
  role: "ai",
  content:
    "Hi there! 👋 I'm the Pyrexx AI virtual assistant. Ask me anything by text, tap the mic icon to speak live, or click Support above to reach our engineering team!",
};

const SUGGESTIONS = [
  { label: "EMR Integrations", query: "What EMR systems does the AI integrate with?" },
  { label: "HIPAA Compliance", query: "Is this voice AI fully HIPAA compliant?" },
  { label: "Pricing & Setup", query: "How much does Pyrexx AI cost?" },
];

const STORAGE_KEY = "pyrexxai-chat-v2";
const FALLBACK =
  "I'm having trouble connecting to the network right now. Please [book a free demo](/book-demo) directly to speak with our engineering team!";

export default function ChatPanel({
  open,
  onClose,
  voiceTriggerNonce = 0,
}: {
  open: boolean;
  onClose: () => void;
  voiceTriggerNonce?: number;
}) {
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);

  const [supportMode, setSupportMode] = useState(false);
  const [supName, setSupName] = useState("");
  const [supEmail, setSupEmail] = useState("");
  const [supClinic, setSupClinic] = useState("");
  const [supMsg, setSupMsg] = useState("");
  const [supSending, setSupSending] = useState(false);
  const [supStatus, setSupStatus] = useState<string | null>(null);

  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastVoiceNonceRef = useRef(0);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = (JSON.parse(saved) as Message[]).filter(
          (m) => typeof m?.content === "string" && m.content.trim().length > 0
        );
        if (parsed.length > 0) {
          setMessages(parsed);
        }
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      const persistable = messages
        .filter((m) => m.content.trim().length > 0)
        .slice(-30);
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
    } catch {
      /* ignore */
    }
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, loading]);

  const activateVoice = useCallback(() => {
    abortRef.current?.abort();
    setLoading(false);
    setMessages((prev) => prev.filter((m) => m.content.trim().length > 0));
    setSupportMode(false);
    setVoiceActive(true);
  }, []);

  useEffect(() => {
    if (voiceTriggerNonce > lastVoiceNonceRef.current) {
      lastVoiceNonceRef.current = voiceTriggerNonce;
      activateVoice();
    }
  }, [voiceTriggerNonce, activateVoice]);

  useEffect(() => {
    if (!open) {
      setVoiceActive(false);
    } else if (!supportMode && !voiceActive) {
      inputRef.current?.focus();
    }
  }, [open, supportMode, voiceActive]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const send = useCallback(
    async (text: string) => {
      const content = text.trim().slice(0, 500);
      if (!content || loading) return;

      const userMsg: Message = { id: crypto.randomUUID(), role: "user", content };
      const aiId = crypto.randomUUID();
      const history = [...messages.filter((m) => m.content.trim().length > 0), userMsg];
      setMessages([...history, { id: aiId, role: "ai", content: "" }]);
      setInput("");
      setLoading(true);

      const controller = new AbortController();
      abortRef.current = controller;
      const patch = (c: string) =>
        setMessages((prev) => prev.map((m) => (m.id === aiId ? { ...m, content: c } : m)));

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history.map(({ role, content: c }) => ({ role, content: c })) }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          const err = await res.json().catch(() => ({ content: null }));
          patch(err?.content || FALLBACK);
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let acc = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          acc += decoder.decode(value, { stream: true });
          patch(acc);
        }
        if (!acc.trim()) patch(FALLBACK);
      } catch (e) {
        if ((e as Error).name !== "AbortError") patch(FALLBACK);
      } finally {
        setLoading(false);
      }
    },
    [messages, loading]
  );

  const appendTranscript = useCallback((role: "user" | "ai", text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role, content: clean }]);
  }, []);

  const compressedChatContext = messages
    .filter((m) => m.content.trim().length > 0)
    .slice(-6)
    .map((m) => `${m.role === "user" ? "Visitor" : "Pyrexx AI"}: ${m.content}`)
    .join(" | ");

  async function submitSupport(e: React.FormEvent) {
    e.preventDefault();
    setSupSending(true);
    setSupStatus(null);
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: supName,
          email: supEmail,
          clinicName: supClinic,
          message: supMsg,
          source: "pyrexxai.com/chat-widget",
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setSupStatus(json?.error || "Failed to send support ticket.");
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: "ai",
            content: `Your support request has been escalated to **support@pyrexxai.com**. Our engineering team will follow up with you at **${supEmail}** shortly!`,
          },
        ]);
        setSupMsg("");
        setSupportMode(false);
      }
    } catch {
      setSupStatus("Network error sending support request.");
    } finally {
      setSupSending(false);
    }
  }

  return (
    <section
      id="chat-panel"
      className="chat"
      role="dialog"
      aria-label="Pyrexx AI Virtual Assistant Chat"
      hidden={!open}
    >
      <div className="chat__head">
        <div>
          <b>Pyrexx AI Assistant</b>
          <span>
            <i className="live-dot" aria-hidden="true" /> {voiceActive ? "Voice Active" : "Online"}
          </span>
        </div>
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          <button
            type="button"
            onClick={() => {
              setVoiceActive(false);
              setSupportMode((v) => !v);
              setSupStatus(null);
            }}
            aria-label="Escalate to customer support"
            title="Contact support@pyrexxai.com"
            style={{
              width: "auto",
              padding: "0 10px",
              borderRadius: 99,
              fontSize: 11.5,
              fontWeight: 600,
              gap: 5,
              display: "inline-flex",
              alignItems: "center",
            }}
          >
            <LifeBuoy className="icon" style={{ width: 14, height: 14 }} aria-hidden="true" />
            {supportMode ? "Back to Chat" : "Support"}
          </button>
          <button type="button" onClick={onClose} aria-label="Close chat window">
            <X className="icon" aria-hidden="true" />
          </button>
        </div>
      </div>

      {supportMode ? (
        <form
          onSubmit={submitSupport}
          className="form"
          style={{ flex: 1, overflowY: "auto", padding: 16, background: "var(--bg-alt)", alignContent: "start" }}
        >
          <p style={{ margin: 0, fontSize: 12.5, color: "var(--muted)" }}>
            Send a direct ticket to <strong>support@pyrexxai.com</strong>. Do not include patient names or health info (PHI).
          </p>
          <label>
            Name
            <input type="text" value={supName} onChange={(e) => setSupName(e.target.value)} placeholder="Dr. Sarah Jenkins" />
          </label>
          <label>
            Work Email *
            <input type="email" required value={supEmail} onChange={(e) => setSupEmail(e.target.value)} placeholder="you@clinic.com" />
          </label>
          <label>
            Clinic Name
            <input type="text" value={supClinic} onChange={(e) => setSupClinic(e.target.value)} placeholder="Radiance MedSpa" />
          </label>
          <label>
            Issue / Support Question *
            <textarea
              required
              rows={3}
              value={supMsg}
              onChange={(e) => setSupMsg(e.target.value)}
              placeholder="Describe how our team can help..."
              style={{ minHeight: 80 }}
            />
          </label>
          {supStatus && (
            <p className="form-status form-status--error" role="alert">
              {supStatus}
            </p>
          )}
          <button type="submit" className="btn btn--primary btn--block" disabled={supSending}>
            {supSending ? "Sending to support@pyrexxai.com..." : "Send to Support"}
          </button>
        </form>
      ) : (
        <>
          <div className="chat__log" ref={logRef} role="log" aria-live="polite" aria-relevant="additions text">
            {messages.map((m) =>
              m.content === "" ? (
                <div key={m.id} className="chat__msg chat__msg--ai chat__typing" aria-label="Assistant is typing">
                  <i />
                  <i />
                  <i />
                </div>
              ) : (
                <div key={m.id} className={`chat__msg chat__msg--${m.role}`}>
                  {m.role === "ai" ? renderSafeMarkdown(m.content) : m.content}
                </div>
              )
            )}
          </div>

          {messages.length <= 1 && !voiceActive && (
            <div className="chat__chips">
              {SUGGESTIONS.map((s) => (
                <button key={s.label} type="button" onClick={() => send(s.query)}>
                  {s.label}
                </button>
              ))}
            </div>
          )}

          {voiceActive ? (
            <VoiceErrorBoundary onRecover={() => setVoiceActive(false)}>
              <ElevenLabsVoiceBar
                chatContext={compressedChatContext}
                onTranscript={appendTranscript}
                onEnd={() => setVoiceActive(false)}
                onErrorNotice={(notice) => appendTranscript("ai", notice)}
              />
            </VoiceErrorBoundary>
          ) : (
            <form
              className="chat__form"
              onSubmit={(e) => {
                e.preventDefault();
                void send(input);
              }}
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask or tap mic to speak..."
                maxLength={500}
                autoComplete="off"
                aria-label="Your message"
              />
              <button
                type="button"
                className="chat__mic-btn"
                onClick={activateVoice}
                aria-label="Speak with AI by voice"
                title="Start live voice conversation"
              >
                <Mic className="icon" aria-hidden="true" />
              </button>
              <button type="submit" disabled={loading || !input.trim()} aria-label="Send message">
                <Send className="icon" aria-hidden="true" />
              </button>
            </form>
          )}
        </>
      )}
    </section>
  );
}