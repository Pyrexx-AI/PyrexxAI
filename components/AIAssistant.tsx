"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { MessageSquare, Mic, X } from "lucide-react";

const loadPanel = () => import("@/components/chat/ChatPanel");
const ChatPanel = dynamic(loadPanel, { ssr: false });

const HOLD_MS = 450;

export default function AIAssistant() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [holding, setHolding] = useState(false);
  const [voiceTriggerNonce, setVoiceTriggerNonce] = useState(0);

  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didHoldRef = useRef(false);

  function clearHold() {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHolding(false);
  }

  function handlePointerDown() {
    void loadPanel();
    didHoldRef.current = false;
    setHolding(true);
    holdTimerRef.current = setTimeout(() => {
      didHoldRef.current = true;
      setHolding(false);
      setMounted(true);
      setOpen(true);
      setVoiceTriggerNonce((n) => n + 1);
    }, HOLD_MS);
  }

  function handlePointerUpOrCancel() {
    clearHold();
  }

  function handleClick() {
    if (didHoldRef.current) {
      didHoldRef.current = false;
      return;
    }
    setMounted(true);
    setOpen((v) => !v);
  }

  return (
    <>
      {mounted && (
        <ChatPanel
          open={open}
          onClose={() => setOpen(false)}
          voiceTriggerNonce={voiceTriggerNonce}
        />
      )}
      <button
        type="button"
        className={`chat-launcher ${holding ? "chat-launcher--holding" : ""}`}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUpOrCancel}
        onPointerLeave={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onClick={handleClick}
        onContextMenu={(e) => e.preventDefault()}
        onFocus={() => void loadPanel()}
        aria-label={open ? "Close AI Assistant" : "Tap to chat or hold to speak with Pyrexx AI"}
        title="Tap to chat · Hold to speak"
        aria-expanded={open}
        aria-controls="chat-panel"
      >
        {open ? (
          <X className="icon" aria-hidden="true" />
        ) : holding ? (
          <Mic className="icon" aria-hidden="true" />
        ) : (
          <MessageSquare className="icon" aria-hidden="true" />
        )}
        {!mounted && <span className="chat-launcher__dot" aria-hidden="true" />}
      </button>
    </>
  );
}