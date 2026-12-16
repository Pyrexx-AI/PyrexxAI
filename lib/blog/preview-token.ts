import crypto from "crypto";

function getPreviewSigningKey(): string | null {
  const key = process.env.BLOG_PREVIEW_SECRET || process.env.REPGET_WEBHOOK_SECRET;
  return key ? key.trim() : null;
}

export function deriveBlogPreviewToken(slug: string): string | null {
  const key = getPreviewSigningKey();
  if (!key) return null;
  return crypto
    .createHmac("sha256", key)
    .update(`blog-preview:${slug.toLowerCase().trim()}`, "utf8")
    .digest("hex");
}

export function verifyBlogPreviewSecret(slug: string, provided: string): boolean {
  const cleanProvided = provided.trim();
  if (!cleanProvided) return false;

  const candidates: string[] = [];
  const derived = deriveBlogPreviewToken(slug);
  if (derived) candidates.push(derived);
  if (process.env.BLOG_PREVIEW_SECRET?.trim()) {
    candidates.push(process.env.BLOG_PREVIEW_SECRET.trim());
  }

  for (const expected of candidates) {
    const a = Buffer.from(expected, "utf8");
    const b = Buffer.from(cleanProvided, "utf8");
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      return true;
    }
  }
  return false;
}