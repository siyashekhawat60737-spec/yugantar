import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getMockDb } from "@/lib/mockDb";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const exclude = searchParams.get("exclude");
  const tagsParam = searchParams.get("tags");

  const hasSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (hasSupabase) {
    try {
      const supabase = createClient();
      let query = supabase
        .from("talks")
        .select(`
          id,
          title,
          slug,
          description,
          likes,
          views,
          tags,
          categories (
            name,
            color
          )
        `)
        .eq("status", "published");

      if (exclude) {
        query = query.neq("slug", exclude);
      }

      if (tagsParam) {
        const tagsList = tagsParam.split(",");
        query = query.overlaps("tags", tagsList);
      }

      const { data, error } = await query.limit(10);

      if (!error && data && data.length > 0) {
        const queryData = data as unknown as Array<{
          id: string;
          title: string;
          slug: string;
          description: string | null;
          views: number;
          likes: number;
          tags: string[];
          categories: { name: string; color: string | null } | null;
        }>;
        // Shuffle and take 4
        const formatted = queryData.map((t) => ({
          id: t.id,
          title: t.title,
          slug: t.slug,
          description: t.description || "",
          category: t.categories?.name || "General",
          categoryColor: t.categories?.color || "#A020F0",
          views: t.views || 0,
          likes: t.likes || 0,
        }));
        const shuffled = formatted.sort(() => 0.5 - Math.random()).slice(0, 4);
        return NextResponse.json(shuffled);
      }
    } catch (err) {
      console.error("GET /api/topics: Supabase fetch failed, falling back to mock DB", err);
    }
  }

  // Fallback to Mock DB
  let topics = getMockDb();
  if (exclude) {
    topics = topics.filter((t) => t.slug !== exclude);
  }
  if (tagsParam) {
    const tagsList = tagsParam.split(",");
    topics = topics.filter((t) => t.tags?.some((tag) => tagsList.includes(tag)));
  }
  // Take 4
  const shuffled = [...topics].sort(() => 0.5 - Math.random()).slice(0, 4);
  return NextResponse.json(shuffled);
}
