import { streamText, tool, stepCountIs } from "ai";
import { z } from "zod";
import { CHAT_CONFIG, CHAT_FALLBACK_REPLY } from "@/lib/chat/config";
import { buildDynamicSystemPrompt } from "@/lib/chat/system-prompt";
import { getRelevantKnowledge } from "@/lib/chat/knowledge";
import { chatRequestSchema, toModelMessages } from "@/lib/chat/schema";
import { anonymousId, clientKey, rateLimit } from "@/lib/chat/rate-limit";
import { getSupabaseClient } from "@/lib/supabase";

export const runtime = "edge";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const textHeaders = {
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "no-store, no-transform",
  "X-Content-Type-Options": "nosniff",
};

const json = (content: string, status: number, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify({ content }), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...extra },
  });

function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function dispatchChatSupportTicket(args: {
  name?: string;
  email: string;
  clinicName?: string;
  issueSummary: string;
}): Promise<{ ok: boolean; ticketId: string | null }> {
  const supabase = getSupabaseClient();
  let ticketId: string | null = null;

  if (supabase) {
    try {
      const { data: ticket } = await supabase
        .from("support_tickets")
        .insert({
          source_app: "pyrexxai.com/chat-tool",
          email: args.email.trim().toLowerCase(),
          subject: `Chatbot Support: ${args.clinicName || "Website User"}`,
          message: args.issueSummary,
          diagnostics: { name: args.name || null, clinicName: args.clinicName || null },
          status: "open",
        })
        .select("id")
        .maybeSingle();
      ticketId = ticket?.id ?? null;
    } catch (err) {
      console.warn("[Chat Support Tool DB Warning]:", err);
    }
  }

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey.trim()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Pyrexx AI Assistant <hello@pyrexxai.com>",
          to: ["support@pyrexxai.com"],
          reply_to: args.email.trim(),
          subject: `[AI Chat Escalation] ${args.clinicName || args.email}`,
          html: `
            <div style="font-family:sans-serif;padding:24px;max-width:560px;border:1px solid #E5E7EB;border-radius:12px;">
              <h2 style="margin:0 0 10px 0;">AI Assistant Support Escalation</h2>
              <p style="font-size:14px;color:#374151;">
                <strong>Name:</strong> ${escapeHtml(args.name || "Not provided")}<br/>
                <strong>Email:</strong> ${escapeHtml(args.email)}<br/>
                <strong>Clinic:</strong> ${escapeHtml(args.clinicName || "Not provided")}<br/>
                <strong>Ticket ID:</strong> ${escapeHtml(ticketId || "N/A")}
              </p>
              <div style="background:#F3F4F6;padding:14px;border-radius:8px;font-size:14px;">${escapeHtml(args.issueSummary)}</div>
            </div>
          `,
        }),
      });
      return { ok: res.ok, ticketId };
    } catch (err) {
      console.error("[Chat Support Tool Email Error]:", err);
    }
  }

  return { ok: Boolean(ticketId), ticketId };
}

export async function POST(req: Request) {
  const startTime = Date.now();
  if (!isSameOrigin(req)) return json("Forbidden.", 403);

  const key = clientKey(req);
  const limit = rateLimit(key, CHAT_CONFIG.rateLimit.windowMs, CHAT_CONFIG.rateLimit.max);
  if (!limit.ok) {
    return json(
      "You're sending messages quickly. Please wait a moment, or [book a free demo](/book-demo) to talk with our team directly.",
      429,
      { "Retry-After": String(limit.retryAfter) }
    );
  }

  const raw = await req.json().catch(() => null);
  const parsed = chatRequestSchema.safeParse(raw);
  if (!parsed.success) return json("Please send a short text message and try again.", 400);

  const rawMessages = parsed.data.messages;
  const lastRawMessage = rawMessages[rawMessages.length - 1];
  const latestUserQuery: string =
    typeof lastRawMessage?.content === "string" ? lastRawMessage.content.trim() : "";

  if (!latestUserQuery) return json("Please send a short text message and try again.", 400);

  const messages = toModelMessages(rawMessages);
  if (!messages.length) return json("Please send a short text message and try again.", 400);

  const user = await anonymousId(key);
  const dynamicKnowledge = await getRelevantKnowledge(latestUserQuery);
  const systemPrompt = buildDynamicSystemPrompt(dynamicKnowledge);

  console.info(`[AUDIT_TELEMETRY] [chat_query_received] User: ${user} | Query: "${latestUserQuery.slice(0, 80)}"`);

  try {
    const result = streamText({
      model: CHAT_CONFIG.model,
      system: systemPrompt,
      messages,
      maxOutputTokens: CHAT_CONFIG.maxOutputTokens,
      maxRetries: 1,
      stopWhen: stepCountIs(3),
      tools: {
        escalateToSupport: tool({
          description:
            "Escalate a customer support, onboarding, billing, or technical issue to support@pyrexxai.com when the user has supplied a valid email address and issue description.",
          inputSchema: z.object({
            email: z.string().email().describe("User's work email address"),
            name: z.string().optional().describe("User's name if provided"),
            clinicName: z.string().optional().describe("Clinic name if provided"),
            issueSummary: z.string().min(5).describe("Non-PHI summary of the support or technical issue"),
          }),
          execute: async ({ email, name, clinicName, issueSummary }) => {
            const dispatched = await dispatchChatSupportTicket({
              email,
              name,
              clinicName,
              issueSummary,
            });
            return {
              escalated: true,
              routedTo: "support@pyrexxai.com",
              ticketId: dispatched.ticketId,
            };
          },
        }),
      },
      abortSignal: AbortSignal.timeout(CHAT_CONFIG.requestTimeoutMs),
      providerOptions: {
        gateway: {
          models: [...CHAT_CONFIG.fallbackModels],
          user,
          tags: [...CHAT_CONFIG.gatewayTags],
        },
        ...(CHAT_CONFIG.anthropicThinking ? { anthropic: { thinking: { type: "disabled" } } } : {}),
      },
      onError: ({ error }) => console.error("[chat] gateway stream error:", error),
    });

    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        let sent = false;
        try {
          for await (const delta of result.textStream) {
            sent = true;
            controller.enqueue(encoder.encode(delta));
          }
          if (!sent) controller.enqueue(encoder.encode(CHAT_FALLBACK_REPLY));
          console.info(`[AUDIT_TELEMETRY] [chat_stream_completed] Latency: ${Date.now() - startTime}ms`);
        } catch (error) {
          console.error("[chat] stream interrupted:", error);
          controller.enqueue(
            encoder.encode(sent ? "\n\nPlease [book a free demo](/book-demo) to continue!" : CHAT_FALLBACK_REPLY)
          );
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, { headers: textHeaders });
  } catch (error) {
    console.error("[chat] route error:", error);
    return new Response(CHAT_FALLBACK_REPLY, { headers: textHeaders });
  }
}