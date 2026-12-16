import { NextResponse } from "next/server";
import { getCanonicalKnowledge, renderCanonicalMarkdown } from "@/lib/knowledge/canonical";

export const runtime = "edge";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const formatParam = (searchParams.get("format") || "").toLowerCase();
  const acceptHeader = (req.headers.get("accept") || "").toLowerCase();
  const wantMarkdown =
    formatParam === "md" ||
    formatParam === "markdown" ||
    (!formatParam && acceptHeader.includes("text/markdown"));

  const kb = await getCanonicalKnowledge();

  if (wantMarkdown) {
    const md = renderCanonicalMarkdown(kb);
    return new Response(md, {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        "X-Robots-Tag": "all",
      },
    });
  }

  return NextResponse.json(kb, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      "X-Robots-Tag": "all",
    },
  });
}