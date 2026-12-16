import crypto from "crypto";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSupabaseClient } from "@/lib/supabase";
import { estimateReadingTime, sanitizeBlogHtml } from "@/lib/blog/sanitize";
import { deriveBlogPreviewToken } from "@/lib/blog/preview-token";

export const runtime = "nodejs";

function verifyRepGetSignature(rawBody: string, headers: Headers): boolean {
  const secret = process.env.REPGET_WEBHOOK_SECRET;
  if (!secret) return false;

  const sigHeader =
    headers.get("x-repget-signature") ||
    headers.get("x-webhook-signature") ||
    headers.get("x-signature-256") ||
    headers.get("x-hub-signature-256") ||
    headers.get("x-signature");

  if (!sigHeader) return false;

  const normalizedReceived = sigHeader.replace(/^sha256=/i, "").trim().toLowerCase();
  const expectedHex = crypto
    .createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest("hex")
    .toLowerCase();

  const a = Buffer.from(expectedHex, "utf8");
  const b = Buffer.from(normalizedReceived, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

function extractHtmlString(data: Record<string, unknown>): string {
  const candidates = [
    data.body,
    data.html,
    data.content,
    data.content_html,
    data.body_html,
    data.html_content,
    data.htmlBody,
    data.html_body,
    data.article_html,
    data.articleBody,
    data.article_body,
    data.markdown,
    data.text,
  ];

  for (const val of candidates) {
    if (typeof val === "string" && val.trim()) {
      return val.trim();
    }
    if (val && typeof val === "object") {
      const nested = val as Record<string, unknown>;
      const nestedStr =
        nested.html ?? nested.body ?? nested.rendered ?? nested.markdown ?? nested.text;
      if (typeof nestedStr === "string" && nestedStr.trim()) {
        return nestedStr.trim();
      }
    }
  }
  return "";
}

async function mirrorImageToStorage(
  supabase: NonNullable<ReturnType<typeof getSupabaseClient>>,
  imageUrl: string,
  slug: string
): Promise<string> {
  if (!imageUrl || !/^https:\/\//i.test(imageUrl)) return imageUrl;

  try {
    const res = await fetch(imageUrl, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return imageUrl;

    const contentType = res.headers.get("content-type") || "image/png";
    if (!contentType.startsWith("image/")) return imageUrl;

    const ext = contentType.includes("webp")
      ? "webp"
      : contentType.includes("jpeg") || contentType.includes("jpg")
      ? "jpg"
      : contentType.includes("svg")
      ? "svg"
      : "png";

    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.byteLength > 8 * 1024 * 1024) return imageUrl;

    const hash = crypto.createHash("sha1").update(imageUrl).digest("hex").slice(0, 10);
    const path = `${slug}/${hash}.${ext}`;

    const { error } = await supabase.storage
      .from("blog-assets")
      .upload(path, bytes, { contentType, upsert: true });

    if (error) return imageUrl;

    const { data } = supabase.storage.from("blog-assets").getPublicUrl(path);
    return data?.publicUrl || imageUrl;
  } catch {
    return imageUrl;
  }
}

async function mirrorInlineImages(
  supabase: NonNullable<ReturnType<typeof getSupabaseClient>>,
  html: string,
  slug: string
): Promise<string> {
  const imgRegex = /<img([^>]+)src=(["'])(https:\/\/[^"']+)\2([^>]*)>/gi;
  const matches = Array.from(html.matchAll(imgRegex)).slice(0, 8);
  let output = html;

  for (const m of matches) {
    const originalUrl = m[3];
    const mirroredUrl = await mirrorImageToStorage(supabase, originalUrl, slug);
    if (mirroredUrl !== originalUrl) {
      output = output.split(originalUrl).join(mirroredUrl);
    }
  }
  return output;
}

export async function POST(req: Request) {
  const rawBody = await req.text();

  if (!verifyRepGetSignature(rawBody, req.headers)) {
    return NextResponse.json({ error: "Invalid RepGet signature" }, { status: 401 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = rawBody.trim() ? (JSON.parse(rawBody) as Record<string, unknown>) : {};
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const envelope =
    payload.article && typeof payload.article === "object"
      ? payload.article
      : payload.post && typeof payload.post === "object"
      ? payload.post
      : payload.data && typeof payload.data === "object"
      ? payload.data
      : payload.payload && typeof payload.payload === "object"
      ? payload.payload
      : payload.item && typeof payload.item === "object"
      ? payload.item
      : payload;

  const data = envelope as Record<string, unknown>;
  const eventName = String(payload.event ?? payload.type ?? data.event ?? "").toLowerCase();

  console.info("[RepGet Webhook] Payload keys:", Object.keys(payload), "Unwrapped keys:", Object.keys(data));

  const title = String(data.title ?? data.headline ?? data.name ?? "").trim();
  const rawHtml = extractHtmlString(data);

  if (
    eventName.includes("ping") ||
    eventName.includes("test") ||
    eventName.includes("verify") ||
    payload.test === true ||
    (!title && !rawHtml && Object.keys(data).length <= 3)
  ) {
    return NextResponse.json({
      ok: true,
      ping: true,
      message: "RepGet webhook connected and verified.",
    });
  }

  const rawSlug = String(data.slug ?? data.url_slug ?? "").trim();
  const slug = slugify(rawSlug || title);
  const excerpt = String(
    data.excerpt ?? data.description ?? data.summary ?? data.meta_description ?? data.metaDescription ?? ""
  )
    .trim()
    .slice(0, 400);

  const rawStatus = String(data.status ?? "draft").toLowerCase();
  const status: "draft" | "published" =
    rawStatus === "published" || rawStatus === "publish" || rawStatus === "live"
      ? "published"
      : "draft";

  const rawCover = String(
    data.coverImage ??
      data.cover_image ??
      data.featuredImage ??
      data.featured_image ??
      data.image ??
      data.imageUrl ??
      data.image_url ??
      ""
  ).trim();
  const authorName = String(
    data.authorName ?? data.author_name ?? data.author ?? "Pyrexx AI Editorial"
  ).trim();
  const tags = Array.isArray(data.tags) ? data.tags.map(String).slice(0, 8) : [];

  if (!title || !slug || !rawHtml) {
    return NextResponse.json(
      {
        error: "Missing title, slug, or HTML body",
        receivedKeys: Object.keys(data),
      },
      { status: 400 }
    );
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database service unavailable" }, { status: 500 });
  }

  const cleanHtml = sanitizeBlogHtml(rawHtml);
  const mirroredHtml = await mirrorInlineImages(supabase, cleanHtml, slug);
  const coverImage = rawCover ? await mirrorImageToStorage(supabase, rawCover, slug) : null;
  const readingTimeMins = estimateReadingTime(mirroredHtml);

  const { data: existing } = await supabase
    .from("blog_posts")
    .select("published_at")
    .eq("slug", slug)
    .maybeSingle();

  const nowIso = new Date().toISOString();
  const publishedAt =
    status === "published" ? existing?.published_at || nowIso : existing?.published_at || null;

  const { error: upsertErr } = await supabase
    .from("blog_posts")
    .upsert(
      {
        slug,
        title,
        excerpt,
        content_html: mirroredHtml,
        cover_image: coverImage,
        status,
        tags,
        reading_time_mins: readingTimeMins,
        author_name: authorName,
        published_at: publishedAt,
        updated_at: nowIso,
      },
      { onConflict: "slug" }
    );

  if (upsertErr) {
    console.error("[RepGet Webhook DB Error]:", upsertErr);
    return NextResponse.json({ error: "Failed to persist blog post" }, { status: 500 });
  }

  // Revalidate static pages ONLY for published articles — prevents Next.js from trying
  // to pre-render an un-published draft into the static ISR cache.
  if (status === "published") {
    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);
    revalidatePath("/sitemap.xml");
  }

  const secret = process.env.REPGET_WEBHOOK_SECRET || "";
  const previewToken = deriveBlogPreviewToken(slug);
  const previewUrl =
    status === "draft" && previewToken
      ? `https://pyrexxai.com/api/blog/preview?slug=${encodeURIComponent(slug)}&secret=${encodeURIComponent(previewToken)}`
      : `https://pyrexxai.com/blog/${slug}`;

  return NextResponse.json({
    ok: true,
    slug,
    status,
    url: previewUrl,
  });
}