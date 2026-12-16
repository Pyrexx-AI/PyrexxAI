import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";

export const runtime = "edge";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    try {
      const requestedDate =
        typeof body?.date === "string" ? body.date : new Date().toISOString().split("T")[0];
      const origin = new URL(req.url).origin;
      const slotsRes = await fetch(
        `${origin}/api/calendar/slots?date=${encodeURIComponent(requestedDate)}`,
        { cache: "no-store", signal: AbortSignal.timeout(6000) }
      );
      const slotsJson = await slotsRes.json();
      return NextResponse.json({ ok: true, ...slotsJson });
    } catch {
      return NextResponse.json({ ok: false, slots: [] }, { status: 502 });
    }
  }

  if (toolName === "escalate_to_support") {
    const email = String(body?.email || "").trim().toLowerCase();
    const issueSummary = String(body?.issueSummary || "").trim().slice(0, 2000);
    const clinicName = String(body?.clinicName || "Voice Concierge Caller").trim().slice(0, 160);

    if (!email || !EMAIL_RE.test(email) || !issueSummary) {
      return NextResponse.json({ error: "Valid email and issueSummary are required" }, { status: 400 });
    }

    const supabase = getSupabaseClient();
    if (supabase) {
      try {
        await supabase.from("support_tickets").insert({
          source_app: "pyrexxai.com/voice-concierge",
          email,
          subject: `Voice Escalation: ${clinicName}`,
          message: issueSummary,
          status: "open",
        });

        const { data: agencyOrg } = await supabase
          .from("organizations")
          .select("id")
          .eq("type", "agency")
          .order("created_at", { ascending: true })
          .limit(1)
          .maybeSingle();

        if (agencyOrg?.id) {
          const { data: existingContact } = await supabase
            .from("contacts")
            .select("id")
            .eq("org_id", agencyOrg.id)
            .eq("email", email)
            .maybeSingle();

          let contactId = existingContact?.id ?? null;
          if (!contactId) {
            const { data: created } = await supabase
              .from("contacts")
              .insert({
                org_id: agencyOrg.id,
                first_name: clinicName.split(/\s+/)[0] || "Voice",
                last_name: "Escalation",
                email,
                type: "lead",
                stage: "New Lead",
              })
              .select("id")
              .maybeSingle();
            contactId = created?.id ?? null;
          }

          if (contactId) {
            const { data: thread } = await supabase
              .from("threads")
              .insert({
                org_id: agencyOrg.id,
                contact_id: contactId,
                channel: "email",
                subject: `[Voice Support] ${clinicName}`,
                is_unread: true,
                preview: issueSummary.slice(0, 100),
              })
              .select("id")
              .maybeSingle();

            if (thread?.id) {
              await supabase.from("messages").insert({
                thread_id: thread.id,
                direction: "inbound",
                content: issueSummary,
              });
            }
          }
        }
      } catch (err) {
        console.warn("[Voice Tool Support DB Warning]:", err);
      }
    }

    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      try {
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
          signal: AbortSignal.timeout(6000),
        });
      } catch (err) {
        console.error("[Voice Tool Support Email Error]:", err);
      }
    }

    return NextResponse.json({ ok: true, routedTo: "support@pyrexxai.com" });
  }

  return NextResponse.json({ error: "Unknown tool" }, { status: 400 });
}