import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { verifyBlogPreviewSecret } from "@/lib/blog/preview-token";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const secret = searchParams.get("secret") || searchParams.get("preview") || "";
  const slug = (searchParams.get("slug") || "").trim();

  if (!slug) {
    return new Response("Missing slug parameter", { status: 400 });
  }

  if (!verifyBlogPreviewSecret(slug, secret)) {
    return new Response("Invalid preview token", { status: 401 });
  }

  draftMode().enable();
  redirect(`/blog/${slug}`);
}