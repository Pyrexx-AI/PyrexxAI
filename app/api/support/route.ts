import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";
import { clientKey, rateLimit } from "@/lib/chat/rate-limit";

export const runtime = "edge";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const key = clientKey(req);
  const limit = rateLimit(`support:${key}`, 60_000, 5);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Please wait a moment before sending another support request." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const name = String(body.name || "").trim().slice(0, 120);
  const email = String(body.email || "").trim().toLowerCase();
  const clinicName = String(body.clinicName || "Website Visitor").trim().slice(0, 160);
  const message = String(body.message || "").trim().slice(0, 2000);
  const source = String(body.source || "pyrexxai.com/chat").slice(0, 80);

  if (!email || !EMAIL_RE.test(email) || !message) {
    return NextResponse.json(
      { error: "Please provide a valid work email and describe how our team can help." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseClient();
  let ticketId: string | null = null;

  if (supabase) {
    try {
      const { data: ticket } = await supabase
        .from("support_tickets")
        .insert({
          source_app: source,
          email,
          subject: `Website Support: ${clinicName}`,
          message,
          diagnostics: { name, clinicName },
          status: "open",
        })
        .select("id")
        .maybeSingle();

      ticketId = ticket?.id ?? null;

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
          const parts = (name || email.split("@")[0]).split(/\s+/);
          const { data: created } = await supabase
            .from("contacts")
            .insert({
              org_id: agencyOrg.id,
              first_name: parts[0] || "Support",
              last_name: parts.slice(1).join(" ") || "Contact",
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
              subject: `[Support] ${clinicName}`,
              is_unread: true,
              preview: message.slice(0, 100),
            })
            .select("id")
            .maybeSingle();

          if (thread?.id) {
            await supabase.from("messages").insert({
              thread_id: thread.id,
              direction: "inbound",
              content: `<p>${escapeHtml(message)}</p>`,
            });
          }
        }
      }
    } catch (err) {
      console.warn("[Website Support DB Warning]:", err);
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
          from: "Pyrexx AI Support <hello@pyrexxai.com>",
          to: ["support@pyrexxai.com"],
          reply_to: email,
          subject: `[Web Support] ${clinicName} (${email})`,
          html: `
            <div style="font-family:sans-serif;padding:24px;max-width:560px;border:1px solid #E5E7EB;border-radius:12px;">
              <h2 style="margin:0 0 12px 0;">Website Support Escalation</h2>
              <p style="font-size:14px;color:#374151;margin:0 0 14px 0;">
                <strong>Name:</strong> ${escapeHtml(name || "N/A")}<br/>
                <strong>Email:</strong> ${escapeHtml(email)}<br/>
                <strong>Clinic:</strong> ${escapeHtml(clinicName)}<br/>
                <strong>Source:</strong> ${escapeHtml(source)}<br/>
                <strong>Ticket ID:</strong> ${escapeHtml(ticketId || "N/A")}
              </p>
              <div style="background:#F3F4F6;padding:14px;border-radius:8px;font-size:14px;white-space:pre-wrap;">${escapeHtml(message)}</div>
            </div>
          `,
        }),
      });
    } catch (emailErr) {
      console.error("[Website Support Email Error]:", emailErr);
    }
  }

  return NextResponse.json({ success: true, ticketId });
}