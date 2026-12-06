import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const secret = searchParams.get("secret") || searchParams.get("preview");
  const slug = searchParams.get("slug");

  const expectedSecret = process.env.REPGET_WEBHOOK_SECRET;
  if (!secret || !expectedSecret || secret !== expectedSecret) {
    return new Response("Invalid secret token", { status: 401 });
  }

  if (!slug) {
    return new Response("Missing slug parameter", { status: 400 });
  }

  draftMode().enable();
  redirect(`/blog/${slug}`);
}