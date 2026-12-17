import { getSupabaseClient } from "@/lib/supabase";

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  coverImage: string | null;
  status: "draft" | "published";
  tags: string[];
  readingTimeMins: number;
  authorName: string;
  publishedAt: string | null;
  updatedAt: string;
}

interface DbBlogRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content_html: string;
  cover_image: string | null;
  status: "draft" | "published";
  tags: unknown;
  reading_time_mins: number | null;
  author_name: string | null;
  published_at: string | null;
  updated_at: string;
}

function mapPost(row: DbBlogRow): BlogPost {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt || "",
    contentHtml: row.content_html,
    coverImage: row.cover_image,
    status: row.status,
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    readingTimeMins: row.reading_time_mins || 4,
    authorName: row.author_name || "Pyrexx AI Editorial",
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
  };
}

export async function getPublishedPosts(limit = 50): Promise<BlogPost[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from("blog_posts")
      .select("id, slug, title, excerpt, content_html, cover_image, status, tags, reading_time_mins, author_name, published_at, updated_at")
      .eq("status", "published")
      .order("published_at", { ascending: false, nullsFirst: false })
      .limit(limit);

    if (error || !data) return [];
    return (data as DbBlogRow[]).map(mapPost);
  } catch {
    return [];
  }
}

export async function getPostBySlug(
  slug: string,
  options: { allowDraft?: boolean } = {}
): Promise<BlogPost | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  try {
    let query = supabase
      .from("blog_posts")
      .select("id, slug, title, excerpt, content_html, cover_image, status, tags, reading_time_mins, author_name, published_at, updated_at")
      .eq("slug", slug);

    if (!options.allowDraft) {
      query = query.eq("status", "published");
    }

    const { data, error } = await query.maybeSingle();
    if (error || !data) return null;
    return mapPost(data as DbBlogRow);
  } catch {
    return null;
  }
}

export async function getRelatedPosts(
  currentSlug: string,
  tags: string[],
  limit = 3
): Promise<BlogPost[]> {
  const all = await getPublishedPosts(25);
  const candidates = all.filter((p) => p.slug !== currentSlug);
  if (!candidates.length) return [];

  const normTags = new Set(tags.map((t) => t.toLowerCase()));
  const scored = candidates.map((post) => {
    const overlap = post.tags.reduce(
      (sum, t) => sum + (normTags.has(t.toLowerCase()) ? 1 : 0),
      0
    );
    return { post, overlap };
  });

  scored.sort((a, b) => b.overlap - a.overlap);
  return scored.slice(0, limit).map((item) => item.post);
}