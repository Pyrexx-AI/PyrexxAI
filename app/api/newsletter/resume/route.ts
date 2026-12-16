import { NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/chat/rate-limit";
import { getSubscriberStatus, verifyResumeToken } from "@/lib/newsletter/town-crier";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const key = clientKey(req);
  const limit = rateLimit(`tc_resume:${key}`, 60_000, 20);
  if (!limit.ok) {
    return NextResponse.json(
      { valid: false, error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  const { searchParams } = new URL(req.url);
  const token = (searchParams.get("token") || "").trim();

  const verified = verifyResumeToken(token);
  if (!verified.valid || !verified.email) {
    return NextResponse.json({ valid: false }, { status: 400 });
  }

  const status = await getSubscriberStatus(verified.email);

  return NextResponse.json(
    {
      valid: true,
      email: verified.email,
      kitDispatched: Boolean(status?.kitDispatched),
    },
    { headers: { "Cache-Control": "no-store, no-transform" } }
  );
}