import { NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/chat/rate-limit";
import { syncLeadToSharedCrm } from "@/lib/crm-sync";
import {
  EMAIL_RE,
  completeStep2Subscriber,
  isSameOrigin,
  sanitizeSingleLine,
  signResumeToken,
  verifyResumeToken,
} from "@/lib/newsletter/town-crier";
import {
  buildVaultWelcomeEmailHtml,
  buildVaultWelcomeEmailText,
  getSpecialtyVaultPreview,
} from "@/lib/newsletter/vault-content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function dispatchToMidas(payload: {
  email: string;
  name: string;
  clinicName: string;
  specialty: string;
  phone?: string;
  phoneConsent: boolean;
  matchedDemoUrl: string;
}): Promise<boolean> {
  const midasKey = process.env.MIDAS_API_KEY;
  if (!midasKey) return false;

  const midasBase = (process.env.MIDAS_API_BASE_URL || "https://midas-aem.vercel.app").replace(/\/$/, "");
  const endpoint =
    process.env.MIDAS_NEWSLETTER_ENDPOINT || `${midasBase}/api/newsletter/subscribe`;

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${midasKey.trim()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        publication: "open-line-weekly",
        kitId: "call-capture-vault-2026",
        email: payload.email,
        name: payload.name,
        clinicName: payload.clinicName,
        specialty: payload.specialty,
        phone: payload.phone || undefined,
        phoneConsent: payload.phoneConsent,
        matchedDemoUrl: payload.matchedDemoUrl,
        source: "pyrexxai.com/town-crier",
      }),
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) {
      console.warn(`[TownCrier MIDAS Dispatch Warning] HTTP ${res.status} from ${endpoint}`);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("[TownCrier MIDAS Dispatch Exception]:", err);
    return false;
  }
}

async function dispatchVaultViaResend(payload: {
  email: string;
  name: string;
  clinicName: string;
  specialty: string;
}): Promise<boolean> {
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) return false;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey.trim()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Pyrexx AI <hello@pyrexxai.com>",
        to: [payload.email],
        reply_to: "hello@pyrexxai.com",
        subject: "Your specialty call scripts + 2-min audit (Pyrexx AI)",
        text: buildVaultWelcomeEmailText(payload),
        html: buildVaultWelcomeEmailHtml(payload),
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      console.error(`[TownCrier Resend Vault Error] HTTP ${res.status}:`, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error("[TownCrier Resend Vault Exception]:", err);
    return false;
  }
}

export async function POST(req: Request) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const key = clientKey(req);
  const limit = rateLimit(`tc_complete:${key}`, 60_000, 8);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Please wait a moment before submitting again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const email = sanitizeSingleLine(body.email, 160).toLowerCase();
  const resumeToken = typeof body.resumeToken === "string" ? body.resumeToken.trim() : "";
  const name = sanitizeSingleLine(body.name, 120);
  const clinicName = sanitizeSingleLine(body.clinicName, 160);
  const specialty = sanitizeSingleLine(body.specialty, 80) || "MedSpa / Aesthetics";
  const phone = sanitizeSingleLine(body.phone, 32);
  const phoneConsent = Boolean(phone && body.phoneConsent === true);

  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Please enter a valid clinic work email." }, { status: 400 });
  }

  if (!name || !clinicName) {
    return NextResponse.json(
      { error: "Please enter your name and clinic name so we can tailor your scripts." },
      { status: 400 }
    );
  }

  if (resumeToken) {
    const check = verifyResumeToken(resumeToken);
    if (!check.valid || check.email !== email) {
      return NextResponse.json({ error: "Session token expired. Please re-enter your email." }, { status: 400 });
    }
  }

  const effectiveToken = resumeToken || signResumeToken(email);
  const preview = getSpecialtyVaultPreview(specialty);
  const matchedDemoUrl = `https://pyrexxai.com/demo/${preview.demoSlug}`;

  await completeStep2Subscriber({
    email,
    resumeToken: effectiveToken,
    name,
    clinicName,
    specialty,
    phone: phone || undefined,
    phoneConsent,
  });

  await syncLeadToSharedCrm({
    name,
    email,
    clinic: clinicName,
    phone: phone || undefined,
    practiceType: specialty,
    callVolume: "Unknown",
    source: "town_crier",
    message: `Unlocked The Clinic Owner's 5-Minute Call-Capture Vault (${specialty}). TCPA phone opt-in: ${
      phoneConsent ? "Yes" : "No"
    }. Matched demo: ${matchedDemoUrl}`,
  });

  const midasOk = await dispatchToMidas({
    email,
    name,
    clinicName,
    specialty,
    phone: phone || undefined,
    phoneConsent,
    matchedDemoUrl,
  });

  const resendOk = midasOk
    ? false
    : await dispatchVaultViaResend({ email, name, clinicName, specialty });

  console.info(
    `[AUDIT_TELEMETRY] [town_crier_completed] Specialty: ${specialty} | MIDAS: ${midasOk} | ResendFallback: ${resendOk}`
  );

  return NextResponse.json({
    ok: true,
    matchedDemoSlug: preview.demoSlug,
    deliveryChannel: midasOk ? "midas" : resendOk ? "resend" : "recorded",
  });
}