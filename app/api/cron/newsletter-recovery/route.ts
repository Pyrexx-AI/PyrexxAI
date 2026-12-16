import crypto from "crypto";
import { NextResponse } from "next/server";
import { listAbandonedCaptures, markRecoveryDispatched } from "@/lib/newsletter/town-crier";
import { buildRecoveryEmailContent } from "@/lib/newsletter/vault-content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function GET(req: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();

  // Fail-closed authorization
  if (!cronSecret || !token || !timingSafeEqualStr(cronSecret, token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const abandoned = await listAbandonedCaptures(25);

  if (!abandoned.length) {
    return NextResponse.json({ ok: true, processed: 0, sent: 0 });
  }

  let sent = 0;
  for (const item of abandoned) {
    if (!resendKey) break;

    const resumeUrl = `https://pyrexxai.com/?kit_resume=${encodeURIComponent(item.resumeToken)}`;
    const content = buildRecoveryEmailContent(resumeUrl);

    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Pyrexx AI <hello@pyrexxai.com>",
          to: [item.email],
          reply_to: "hello@pyrexxai.com",
          subject: content.subject,
          text: content.text,
          html: content.html,
        }),
        signal: AbortSignal.timeout(6000),
      });

      if (res.ok) {
        await markRecoveryDispatched(item);
        sent += 1;
      }
    } catch (err) {
      console.error(`[TownCrier Recovery Cron Error] Email failed:`, err);
    }
  }

  return NextResponse.json({
    ok: true,
    processed: abandoned.length,
    sent,
    missingResendKey: !resendKey,
  });
}