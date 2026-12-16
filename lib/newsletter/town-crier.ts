import crypto from "crypto";
import { getSupabaseClient } from "@/lib/supabase";
import { getSpecialtyVaultPreview } from "@/lib/newsletter/vault-content";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOKEN_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;

export interface TownCrierSubscriberRecord {
  email: string;
  name?: string | null;
  clinicName?: string | null;
  specialty?: string | null;
  phone?: string | null;
  phoneConsent?: boolean;
  resumeToken: string;
  kitDispatched: boolean;
  recoverySent: boolean;
  capturedAt: string;
}

function getSigningSecret(): string {
  return (
    process.env.TOWN_CRIER_SECRET ||
    process.env.REPGET_WEBHOOK_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "pyrexx-town-crier-fallback-dev-only"
  ).trim();
}

export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

export function sanitizeSingleLine(value: unknown, maxLen: number): string {
  return String(value || "")
    .replace(/[\r\n<>`]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

export function signResumeToken(email: string, iat = Date.now()): string {
  const cleanEmail = email.toLowerCase().trim();
  const payload = Buffer.from(JSON.stringify({ e: cleanEmail, t: iat }), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload, "utf8")
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyResumeToken(token: string): { valid: boolean; email?: string; issuedAt?: number } {
  if (!token || !token.includes(".")) return { valid: false };
  const [payload, providedSig] = token.split(".");
  if (!payload || !providedSig) return { valid: false };

  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload, "utf8")
    .digest("base64url");

  const a = Buffer.from(expectedSig, "utf8");
  const b = Buffer.from(providedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false };
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      e?: string;
      t?: number;
    };
    const email = String(decoded.e || "").toLowerCase().trim();
    const issuedAt = Number(decoded.t || 0);
    if (!EMAIL_RE.test(email) || !issuedAt || Date.now() - issuedAt > TOKEN_MAX_AGE_MS) {
      return { valid: false };
    }
    return { valid: true, email, issuedAt };
  } catch {
    return { valid: false };
  }
}

function isMissingTableError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  return (
    err.code === "42P01" ||
    err.code === "PGRST205" ||
    Boolean(err.message && err.message.toLowerCase().includes("newsletter_subscribers"))
  );
}

export async function getSubscriberStatus(email: string): Promise<TownCrierSubscriberRecord | null> {
  const cleanEmail = email.toLowerCase().trim();
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from("newsletter_subscribers")
      .select("email, name, clinic_name, specialty, phone, phone_consent, resume_token, kit_dispatched, recovery_sent, captured_at")
      .eq("email", cleanEmail)
      .maybeSingle();

    if (!error && data) {
      return {
        email: cleanEmail,
        name: data.name ?? null,
        clinicName: data.clinic_name ?? null,
        specialty: data.specialty ?? null,
        phone: data.phone ?? null,
        phoneConsent: Boolean(data.phone_consent),
        resumeToken: data.resume_token || signResumeToken(cleanEmail),
        kitDispatched: Boolean(data.kit_dispatched),
        recoverySent: Boolean(data.recovery_sent),
        capturedAt: data.captured_at || new Date().toISOString(),
      };
    }

    if (error && !isMissingTableError(error) && error.code !== "42703") {
      console.warn("[TownCrier Store Read Warning]:", error.message);
    }

    const { data: leadRow } = await supabase
      .from("leads")
      .select("name, clinic, practice_type, metadata, created_at")
      .eq("email", cleanEmail)
      .eq("metadata->>funnel", "town_crier")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!leadRow) return null;
    const meta = (leadRow.metadata || {}) as Record<string, unknown>;
    return {
      email: cleanEmail,
      name: leadRow.name,
      clinicName: leadRow.clinic,
      specialty: leadRow.practice_type,
      phone: typeof meta.phone === "string" ? meta.phone : null,
      phoneConsent: Boolean(meta.phone_consent),
      resumeToken: typeof meta.resume_token === "string" ? meta.resume_token : signResumeToken(cleanEmail),
      kitDispatched: Boolean(meta.kit_dispatched),
      recoverySent: Boolean(meta.recovery_sent),
      capturedAt: typeof meta.captured_at === "string" ? meta.captured_at : leadRow.created_at,
    };
  } catch (err) {
    console.warn("[TownCrier getSubscriberStatus Exception]:", err);
    return null;
  }
}

export async function saveStep1Capture(email: string): Promise<{
  resumeToken: string;
  alreadySent: boolean;
  matchedDemoSlug: string;
}> {
  const cleanEmail = email.toLowerCase().trim();
  const existing = await getSubscriberStatus(cleanEmail);
  if (existing?.kitDispatched) {
    return {
      resumeToken: existing.resumeToken,
      alreadySent: true,
      matchedDemoSlug: getSpecialtyVaultPreview(existing.specialty || undefined).demoSlug,
    };
  }

  const resumeToken = existing?.resumeToken || signResumeToken(cleanEmail);
  const nowIso = new Date().toISOString();
  const supabase = getSupabaseClient();

  if (supabase) {
    try {
      const { error } = await supabase.from("newsletter_subscribers").upsert(
        {
          email: cleanEmail,
          resume_token: resumeToken,
          source: "open-line-weekly",
          status: "captured",
          kit_dispatched: false,
          recovery_sent: existing?.recoverySent ?? false,
          captured_at: existing?.capturedAt || nowIso,
          updated_at: nowIso,
        },
        { onConflict: "email" }
      );

      if (!error) {
        return { resumeToken, alreadySent: false, matchedDemoSlug: "luxe-medspa" };
      }

      if (error.code === "42703") {
        const retry = await supabase.from("newsletter_subscribers").upsert(
          {
            email: cleanEmail,
            resume_token: resumeToken,
            kit_dispatched: false,
            recovery_sent: existing?.recoverySent ?? false,
            captured_at: existing?.capturedAt || nowIso,
          },
          { onConflict: "email" }
        );
        if (!retry.error) {
          return { resumeToken, alreadySent: false, matchedDemoSlug: "luxe-medspa" };
        }
      }

      if (!isMissingTableError(error) && error.code !== "42703") {
        console.warn("[TownCrier Step1 Warning]:", error.message);
      }

      // Defensive fallback onto shared `leads` table (zero SQL run required)
      const { data: existingLead } = await supabase
        .from("leads")
        .select("id, metadata")
        .eq("email", cleanEmail)
        .eq("metadata->>funnel", "town_crier")
        .limit(1)
        .maybeSingle();

      if (existingLead) {
        await supabase
          .from("leads")
          .update({
            metadata: {
              ...(existingLead.metadata || {}),
              funnel: "town_crier",
              stage: "captured",
              resume_token: resumeToken,
              kit_dispatched: false,
              captured_at: existing?.capturedAt || nowIso,
            },
          })
          .eq("id", existingLead.id);
      } else {
        await supabase.from("leads").insert({
          name: "Pending Vault Subscriber",
          email: cleanEmail,
          clinic: "Pending Practice",
          practice_type: "MedSpa / Aesthetics",
          call_volume: "Unknown",
          message: "Town Crier Step 1 Email Capture (Vault deferred)",
          source: "contact_form",
          status: "new",
          metadata: {
            funnel: "town_crier",
            publication: "open-line-weekly",
            stage: "captured",
            resume_token: resumeToken,
            kit_dispatched: false,
            recovery_sent: false,
            captured_at: nowIso,
          },
          created_at: nowIso,
        });
      }
    } catch (err) {
      console.warn("[TownCrier Step1 DB Fallback Warning]:", err);
    }
  }

  return { resumeToken, alreadySent: false, matchedDemoSlug: "luxe-medspa" };
}

export async function completeStep2Subscriber(params: {
  email: string;
  resumeToken: string;
  name: string;
  clinicName: string;
  specialty: string;
  phone?: string;
  phoneConsent: boolean;
}): Promise<void> {
  const cleanEmail = params.email.toLowerCase().trim();
  const nowIso = new Date().toISOString();
  const supabase = getSupabaseClient();
  if (!supabase) return;

  try {
    const { error } = await supabase.from("newsletter_subscribers").upsert(
      {
        email: cleanEmail,
        name: params.name,
        clinic_name: params.clinicName,
        specialty: params.specialty,
        phone: params.phone || null,
        phone_consent: params.phoneConsent,
        resume_token: params.resumeToken,
        source: "open-line-weekly",
        status: "completed",
        kit_dispatched: true,
        kit_dispatched_at: nowIso,
        completed_at: nowIso,
        updated_at: nowIso,
      },
      { onConflict: "email" }
    );

    if (!error) return;

    if (error.code === "42703") {
      const retry = await supabase.from("newsletter_subscribers").upsert(
        {
          email: cleanEmail,
          name: params.name,
          clinic_name: params.clinicName,
          specialty: params.specialty,
          phone: params.phone || null,
          phone_consent: params.phoneConsent,
          resume_token: params.resumeToken,
          kit_dispatched: true,
        },
        { onConflict: "email" }
      );
      if (!retry.error) return;
    }

    const { data: existingLead } = await supabase
      .from("leads")
      .select("id, metadata")
      .eq("email", cleanEmail)
      .eq("metadata->>funnel", "town_crier")
      .limit(1)
      .maybeSingle();

    const meta = {
      ...(existingLead?.metadata || {}),
      funnel: "town_crier",
      publication: "open-line-weekly",
      kit_version: "call-capture-vault-2026",
      stage: "completed",
      resume_token: params.resumeToken,
      kit_dispatched: true,
      kit_dispatched_at: nowIso,
      phone: params.phone || null,
      phone_consent: params.phoneConsent,
    };

    if (existingLead) {
      await supabase
        .from("leads")
        .update({
          name: params.name,
          clinic: params.clinicName,
          practice_type: params.specialty,
          status: "qualified",
          message: `Unlocked 5-Min Call-Capture Vault (${params.specialty}). Phone opt-in: ${params.phoneConsent ? "Yes" : "No"}.`,
          metadata: meta,
        })
        .eq("id", existingLead.id);
    } else {
      await supabase.from("leads").insert({
        name: params.name,
        email: cleanEmail,
        clinic: params.clinicName,
        practice_type: params.specialty,
        call_volume: "Unknown",
        message: `Unlocked 5-Min Call-Capture Vault (${params.specialty}). Phone opt-in: ${params.phoneConsent ? "Yes" : "No"}.`,
        source: "contact_form",
        status: "qualified",
        metadata: meta,
        created_at: nowIso,
      });
    }
  } catch (err) {
    console.warn("[TownCrier Step2 DB Warning]:", err);
  }
}

export async function listAbandonedCaptures(maxBatch = 25): Promise<
  Array<{ email: string; resumeToken: string; sourceTable: "newsletter_subscribers" | "leads"; id?: string }>
> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const twentyMinsAgo = new Date(Date.now() - 20 * 60_000).toISOString();
  const fortyEightHoursAgo = new Date(Date.now() - 48 * 3600_000).toISOString();

  try {
    const { data, error } = await supabase
      .from("newsletter_subscribers")
      .select("email, resume_token, captured_at")
      .eq("kit_dispatched", false)
      .eq("recovery_sent", false)
      .lte("captured_at", twentyMinsAgo)
      .gte("captured_at", fortyEightHoursAgo)
      .limit(maxBatch);

    if (!error && data) {
      return data
        .filter((r) => Boolean(r.email))
        .map((r) => ({
          email: String(r.email).toLowerCase(),
          resumeToken: String(r.resume_token || signResumeToken(String(r.email))),
          sourceTable: "newsletter_subscribers" as const,
        }));
    }

    const { data: leadRows } = await supabase
      .from("leads")
      .select("id, email, metadata, created_at")
      .eq("metadata->>funnel", "town_crier")
      .eq("metadata->>kit_dispatched", "false")
      .eq("metadata->>recovery_sent", "false")
      .lte("created_at", twentyMinsAgo)
      .gte("created_at", fortyEightHoursAgo)
      .limit(maxBatch);

    if (!leadRows) return [];
    return leadRows
      .filter((r) => Boolean(r.email))
      .map((r) => {
        const meta = (r.metadata || {}) as Record<string, unknown>;
        return {
          id: r.id,
          email: String(r.email).toLowerCase(),
          resumeToken: String(meta.resume_token || signResumeToken(String(r.email))),
          sourceTable: "leads" as const,
        };
      });
  } catch (err) {
    console.warn("[TownCrier listAbandonedCaptures Warning]:", err);
    return [];
  }
}

export async function markRecoveryDispatched(item: {
  email: string;
  sourceTable: "newsletter_subscribers" | "leads";
  id?: string;
}): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  const nowIso = new Date().toISOString();

  try {
    if (item.sourceTable === "newsletter_subscribers") {
      const { error } = await supabase
        .from("newsletter_subscribers")
        .update({ recovery_sent: true, recovery_sent_at: nowIso, updated_at: nowIso })
        .eq("email", item.email);

      if (error?.code === "42703") {
        await supabase
          .from("newsletter_subscribers")
          .update({ recovery_sent: true })
          .eq("email", item.email);
      }
    } else if (item.id) {
      const { data: row } = await supabase.from("leads").select("metadata").eq("id", item.id).maybeSingle();
      await supabase
        .from("leads")
        .update({
          metadata: {
            ...(row?.metadata || {}),
            recovery_sent: true,
            recovery_sent_at: nowIso,
          },
        })
        .eq("id", item.id);
    }
  } catch (err) {
    console.warn("[TownCrier markRecoveryDispatched Warning]:", err);
  }
}