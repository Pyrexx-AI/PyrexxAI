import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";
import { resolveDemoProspect } from "@/lib/demo/prospects";
import { clientKey, rateLimit } from "@/lib/chat/rate-limit";

export const runtime = "edge";
export const dynamic = "force-dynamic";

const MAX_DEMO_CALLS_PER_SLUG_24H = 25;

function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

async function verifyTurnstileIfEnabled(token: string | undefined, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // Optional until Turnstile keys are configured in Phase 0
  if (!token) return false;

  try {
    const formData = new FormData();
    formData.append("secret", secret);
    formData.append("response", token);
    if (ip !== "anonymous") formData.append("remoteip", ip);

    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: formData,
    });
    const json = (await res.json()) as { success?: boolean };
    return Boolean(json.success);
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const ip = clientKey(req);
  const limit = rateLimit(`voice:${ip}`, 10 * 60_000, 5); // Max 5 voice calls per 10 mins per IP
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Voice session limit reached. Please wait a few minutes or continue via text chat." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  const body = await req.json().catch(() => ({}));
  const mode = body?.mode === "demo" ? "demo" : "concierge";
  const slug = typeof body?.slug === "string" ? body.slug : "";
  const turnstileToken = typeof body?.turnstileToken === "string" ? body.turnstileToken : undefined;
  const chatContext = typeof body?.chatContext === "string" ? body.chatContext.slice(0, 1000) : "";
  const activeSpecialty =
    typeof body?.activeSpecialty === "string" ? body.activeSpecialty.slice(0, 80) : "Private Practice Healthcare";

  const turnstileOk = await verifyTurnstileIfEnabled(turnstileToken, ip);
  if (!turnstileOk) {
    return NextResponse.json({ error: "Verification challenge failed. Please try again." }, { status: 403 });
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  const agentId =
    mode === "demo"
      ? process.env.ELEVENLABS_DEMO_AGENT_ID || process.env.ELEVENLABS_CONCIERGE_AGENT_ID
      : process.env.ELEVENLABS_CONCIERGE_AGENT_ID;

  if (!apiKey || !agentId) {
    return NextResponse.json(
      { error: "Voice AI is currently being provisioned. Please use text chat or book a demo directly." },
      { status: 503 }
    );
  }

  let dynamicVariables: Record<string, string> = {
    source_mode: mode,
    active_specialty: activeSpecialty,
    chat_context: chatContext || "Visitor started a fresh voice inquiry.",
  };

  if (mode === "demo") {
    const profile = await resolveDemoProspect(slug || "luxe-medspa");
    const supabase = getSupabaseClient();

    if (supabase && !profile.isFallbackSample) {
      const { data: row } = await supabase
        .from("demo_prospects")
        .select("demo_calls_used, last_called_at")
        .eq("slug", profile.slug)
        .maybeSingle();

      if (row) {
        const within24h =
          row.last_called_at && Date.now() - new Date(row.last_called_at).getTime() < 24 * 3600_000;
        const count = within24h ? Number(row.demo_calls_used || 0) : 0;

        if (count >= MAX_DEMO_CALLS_PER_SLUG_24H) {
          return NextResponse.json(
            { error: "This personalized demo has reached its daily call allowance. Book a live walkthrough below." },
            { status: 429 }
          );
        }

        await supabase
          .from("demo_prospects")
          .update({ demo_calls_used: count + 1, last_called_at: new Date().toISOString() })
          .eq("slug", profile.slug);
      }
    }

    dynamicVariables = {
      ...dynamicVariables,
      clinic_name: profile.clinicName,
      specialty: profile.specialty,
      providers: profile.providers.join("; ") || "Practice clinicians",
      insurances: profile.insurances.join(", ") || "Major PPO & Self-Pay",
      hours: profile.hours,
    };
  }

  try {
    // cache: "no-store" ensures Vercel never caches single-use signed URLs
    const elRes = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=${encodeURIComponent(agentId)}`,
      {
        headers: { "xi-api-key": apiKey.trim() },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!elRes.ok) {
      console.error(`[ElevenLabs Signed URL Error] HTTP ${elRes.status}:`, await elRes.text());
      return NextResponse.json({ error: "Unable to connect voice channel right now." }, { status: 502 });
    }

    const json = (await elRes.json()) as { signed_url?: string };
    if (!json.signed_url) {
      return NextResponse.json({ error: "Missing signed URL from voice provider." }, { status: 502 });
    }

    return NextResponse.json(
      {
        signedUrl: json.signed_url,
        dynamicVariables,
        maxDurationSeconds: mode === "demo" ? 90 : 120,
      },
      { headers: { "Cache-Control": "no-store, no-transform" } }
    );
  } catch (err) {
    console.error("[ElevenLabs Signed URL Exception]:", err);
    return NextResponse.json({ error: "Voice service timed out." }, { status: 504 });
  }
}