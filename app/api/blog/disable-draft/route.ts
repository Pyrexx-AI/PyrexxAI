import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

export const runtime = "nodejs";

export async function GET(request: Request) {
  draftMode().disable();
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");
  redirect(slug ? `/blog/${slug}` : "/blog");
}