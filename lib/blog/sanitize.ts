const FORBIDDEN_WITH_CONTENT =
  /<(script|style|iframe|object|embed|noscript|template|svg|math|form|textarea)[^>]*>[\s\S]*?<\/\1>/gi;
const FORBIDDEN_SELF_OR_UNCLOSED =
  /<\/?(script|style|iframe|object|embed|noscript|template|svg|math|form|input|button|select|textarea|meta|link|base)[^>]*>/gi;
const EVENT_HANDLERS = /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const BAD_PROTOCOLS = /\s+(href|src|xlink:href|action|formaction)\s*=\s*(["'])\s*(?:javascript:|vbscript:|data:text\/html)[\s\S]*?\2/gi;
const SRCSET_BAD = /\s+srcset\s*=\s*(["'])[\s\S]*?\1/gi;

export function sanitizeBlogHtml(rawHtml: string): string {
  if (!rawHtml) return "";

  return rawHtml
    .replace(FORBIDDEN_WITH_CONTENT, "")
    .replace(FORBIDDEN_SELF_OR_UNCLOSED, "")
    .replace(EVENT_HANDLERS, "")
    .replace(BAD_PROTOCOLS, ' $1="#"')
    .replace(SRCSET_BAD, "")
    .trim();
}

export function estimateReadingTime(html: string): number {
  const plain = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const words = plain ? plain.split(" ").length : 0;
  return Math.max(1, Math.ceil(words / 220));
}