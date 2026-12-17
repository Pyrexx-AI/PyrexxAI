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
  firstName: string;
  clinicName: string;
  specialty: string;
  phone?: string;
  phoneConsent: boolean;
  matchedDemoUrl: string;
  matchedClinicUrl: string;
  quickWinTitle: string;
  quickWinScript: string;
  tags: string[];
}): Promise<{ eventTracked: boolean; subscribed: boolean }> {
  const midasKey = process.env.MIDAS_API_KEY?.trim();
  if (!midasKey) return { eventTracked: false, subscribed: false };

  const midasBase = (process.env.MIDAS_API_BASE_URL || "https://midas.pyrexxai.com").replace(/\/$/, "");
  let eventTracked = false;
  let subscribed = false;

  // 1. Fire MIDAS v3.4 Behavioral Event (powers {{event.matchedDemoUrl}}, {{event.clinicName}}, etc.)
  try {
    const eventRes = await fetch(`${midasBase}/api/events/track`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${midasKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: payload.email,
        eventName: "vault.unlocked",
        idempotencyKey: `vault_unlocked_${payload.email}`,
        properties: {
          firstName: payload.firstName,
          name: payload.name,
          clinicName: payload.clinicName,
          company: payload.clinicName,
          specialty: payload.specialty,
          matchedDemoUrl: payload.matchedDemoUrl,
          matchedClinicUrl: payload.matchedClinicUrl,
          quickWinTitle: payload.quickWinTitle,
          quickWinScript: payload.quickWinScript,
          cadence: "daily",
          gongSlug: "open-line-weekly",
          phone: payload.phone || undefined,
          phoneConsent: payload.phoneConsent,
          source: "pyrexxai.com/town-crier",
        },
      }),
      signal: AbortSignal.timeout(6000),
    });
    eventTracked = eventRes.ok;
    if (!eventRes.ok) {
      console.warn(`[TownCrier MIDAS Event Warning] HTTP ${eventRes.status}`);
    }
  } catch (err) {
    console.warn("[TownCrier MIDAS Event Exception]:", err);
  }

  // 2. Optional direct Gong Subscribe Endpoint (if configured on MIDAS)
  const gongEndpoint = process.env.MIDAS_NEWSLETTER_ENDPOINT?.trim();
  if (gongEndpoint) {
    try {
      const subRes = await fetch(gongEndpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${midasKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          gongSlug: "open-line-weekly",
          publication: "open-line-weekly",
          kitId: "call-capture-vault-2026",
          cadence: "daily",
          email: payload.email,
          name: payload.name,
          company: payload.clinicName,
          clinicName: payload.clinicName,
          specialty: payload.specialty,
          tags: payload.tags,
          phone: payload.phone || undefined,
          phoneConsent: payload.phoneConsent,
          matchedDemoUrl: payload.matchedDemoUrl,
          metadata: {
            company: payload.clinicName,
            clinicName: payload.clinicName,
            specialty: payload.specialty,
            matchedDemoUrl: payload.matchedDemoUrl,
            phoneConsent: payload.phoneConsent,
          },
          source: "pyrexxai.com/town-crier",
        }),
        signal: AbortSignal.timeout(6000),
      });
      subscribed = subRes.ok;
      if (!subRes.ok) {
        console.warn(`[TownCrier MIDAS Subscribe Warning] HTTP ${subRes.status}`);
      }
    } catch (err) {
      console.warn("[TownCrier MIDAS Subscribe Exception]:", err);
    }
  }

  return { eventTracked, subscribed };
}

async function dispatchVaultViaResend(payload: {
  email: string;
  name: string;
  clinicName: string;
  specialty: string;
}): Promise<boolean> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (!resendKey) return false;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Pyrexx AI <hello@pyrexxai.com>",
        to: [payload.email],
        reply_to: "hello@pyrexxai.com",
        subject: `5-Minute Call-Capture Vault for ${payload.clinicName}`,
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
  const firstName = name.split(/\s+/)[0] || "there";
  const matchedDemoUrl = `https://pyrexxai.com/demo/${preview.demoSlug}`;
  const matchedClinicUrl = `https://pyrexxai.com/clinics/${preview.clinicSlug}`;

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
    message: `Unlocked The Clinic Owner's 5-Minute Call-Capture Vault (${specialty} · Daily cadence). TCPA phone opt-in: ${
      phoneConsent ? "Yes" : "No"
    }. Matched demo: ${matchedDemoUrl}`,
  });

  const midas = await dispatchToMidas({
    email,
    name,
    firstName,
    clinicName,
    specialty,
    phone: phone || undefined,
    phoneConsent,
    matchedDemoUrl,
    matchedClinicUrl,
    quickWinTitle: preview.scriptTitle,
    quickWinScript: preview.scriptText,
    tags: ["open-line-weekly", preview.clinicSlug, preview.demoSlug],
  });

  // Guarantee delivery unless MIDAS_HANDLES_WELCOME=true AND MIDAS accepted the trigger/subscription
  const midasHandledWelcome =
    process.env.MIDAS_HANDLES_WELCOME === "true" && (midas.eventTracked || midas.subscribed);

  const resendOk = midasHandledWelcome
    ? false
    : await dispatchVaultViaResend({ email, name, clinicName, specialty });

  console.info(
    `[AUDIT_TELEMETRY] [town_crier_completed] Specialty: ${specialty} | MidasEvent: ${midas.eventTracked} | MidasSub: ${midas.subscribed} | ResendDirect: ${resendOk}`
  );

  return NextResponse.json({
    ok: true,
    matchedDemoSlug: preview.demoSlug,
    deliveryChannel: midasHandledWelcome ? "midas" : resendOk ? "resend" : "recorded",
  });
}