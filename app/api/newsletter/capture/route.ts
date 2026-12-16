import { NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/chat/rate-limit";
import { EMAIL_RE, isSameOrigin, sanitizeSingleLine, saveStep1Capture } from "@/lib/newsletter/town-crier";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const key = clientKey(req);
  const limit = rateLimit(`tc_capture:${key}`, 60_000, 10);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment before trying again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  const body = await req.json().catch(() => null);
  const email = sanitizeSingleLine(body?.email, 160).toLowerCase();

  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Please enter a valid clinic work email." }, { status: 400 });
  }

  const result = await saveStep1Capture(email);
  return NextResponse.json({
    ok: true,
    alreadySent: result.alreadySent,
    resumeToken: result.resumeToken,
    matchedDemoSlug: result.matchedDemoSlug,
  });
}