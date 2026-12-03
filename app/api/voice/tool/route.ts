import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";

export const runtime = "edge";

function timingSafeMatch(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function POST(req: Request) {
  const secret = process.env.ELEVENLABS_TOOL_SECRET;
  const provided =
    req.headers.get("x-pyrexx-tool-secret") ||
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim() ||
    "";

  if (!secret || !provided || !timingSafeMatch(secret, provided)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const toolName = String(body?.tool || "");

  if (toolName === "get_available_slots") {
    const requestedDate = typeof body?.date === "string" ? body.date : new Date().toISOString().split("T")[0];
    const origin = new URL(req.url).origin;
    const slotsRes = await fetch(`${origin}/api/calendar/slots?date=${encodeURIComponent(requestedDate)}`, {
      cache: "no-store",
    });
    const slotsJson = await slotsRes.json();
    return NextResponse.json({ ok: true, ...slotsJson });
  }

  if (toolName === "escalate_to_support") {
    const email = String(body?.email || "").trim().toLowerCase();
    const issueSummary = String(body?.issueSummary || "").trim();
    const clinicName = String(body?.clinicName || "Voice Concierge Caller").trim();

    if (!email || !issueSummary) {
      return NextResponse.json({ error: "Missing email or issueSummary" }, { status: 400 });
    }

    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.from("support_tickets").insert({
        source_app: "pyrexxai.com/voice-concierge",
        email,
        subject: `Voice Escalation: ${clinicName}`,
        message: issueSummary,
        status: "open",
      });
    }

    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey.trim()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Pyrexx AI Voice <hello@pyrexxai.com>",
          to: ["support@pyrexxai.com"],
          reply_to: email,
          subject: `[Voice Concierge Escalation] ${clinicName} (${email})`,
          text: `Caller Email: ${email}\nClinic: ${clinicName}\n\nSummary:\n${issueSummary}`,
        }),
      });
    }

    return NextResponse.json({ ok: true, routedTo: "support@pyrexxai.com" });
  }

  return NextResponse.json({ error: "Unknown tool" }, { status: 400 });
}