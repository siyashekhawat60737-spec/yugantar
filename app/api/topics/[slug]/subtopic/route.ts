import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { addSubtopicToTopic } from "@/lib/mockDb";

export async function POST(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const { slug } = params;

  try {
    const body = await request.json();
    const { subtopic } = body;

    if (!subtopic || typeof subtopic !== "string" || subtopic.trim().length === 0) {
      return NextResponse.json({ error: "Invalid subtopic content" }, { status: 400 });
    }

    const hasSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (hasSupabase) {
      const supabase = createClient();
      
      // Get the talk/topic id
      const { data: talk, error: talkError } = await supabase
        .from("talks")
        .select("id")
        .eq("slug", slug)
        .single();

      if (!talkError && talk) {
        const { error: insertError } = await supabase
          .from("subtopic_seeds")
          .insert({
            parent_talk_id: talk.id,
            title: subtopic.trim()
          });

        if (!insertError) {
          return NextResponse.json({ success: true });
        }
      }
    }
  } catch (err) {
    console.error(`POST /api/topics/${slug}/subtopic: Error processing subtopic`, err);
  }

  // Fallback to Mock DB
  try {
    const body = await request.json().catch(() => ({}));
    const { subtopic } = body;
    if (subtopic && typeof subtopic === "string" && subtopic.trim().length > 0) {
      const updated = addSubtopicToTopic(slug, subtopic.trim());
      if (updated) {
        return NextResponse.json({ success: true, subtopics: updated.subtopics });
      }
    }
  } catch (err) {
    console.error(`POST /api/topics/${slug}/subtopic: Mock subtopic processing failed`, err);
  }

  return NextResponse.json({ error: "Failed to process subtopic submission" }, { status: 500 });
}
