import { getCanonicalKnowledge, renderCanonicalMarkdown } from "@/lib/knowledge/canonical";

export const revalidate = 300;

export async function GET() {
  const kb = await getCanonicalKnowledge();
  const markdown = renderCanonicalMarkdown(kb);

  return new Response(markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      "X-Robots-Tag": "all",
    },
  });
}