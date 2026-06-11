import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { reactToTopic } from "@/lib/mockDb";

const VALID_REACTIONS = ["inspired", "curious", "challenged", "moved"];

export async function POST(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const { slug } = params;

  try {
    const body = await request.json();
    const { reaction } = body;

    if (!reaction || !VALID_REACTIONS.includes(reaction)) {
      return NextResponse.json({ error: "Invalid reaction type" }, { status: 400 });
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
        // Fetch current reactions
        const { data: rxData, error: rxError } = await supabase
          .from("talk_reactions")
          .select("inspired, curious, challenged, moved")
          .eq("talk_id", talk.id)
          .single();

        let reactions = rxData;
        if (rxError || !reactions) {
          reactions = { inspired: 0, curious: 0, challenged: 0, moved: 0 };
        }

        // Cast reaction key for Type Safety
        const rxKey = reaction as "inspired" | "curious" | "challenged" | "moved";

        // Increment reaction count
        const updatedCount = ((reactions as Record<string, number>)[rxKey] || 0) + 1;

        // Perform upsert/update
        const { error: updateError } = await supabase
          .from("talk_reactions")
          .upsert({
            talk_id: talk.id,
            ...reactions,
            [rxKey]: updatedCount
          });

        if (!updateError) {
          const newReactions = {
            ...reactions,
            [rxKey]: updatedCount
          };
          return NextResponse.json({ success: true, reactions: newReactions });
        }
      }
    }
  } catch (err) {
    console.error(`POST /api/topics/${slug}/react: Error processing reaction`, err);
  }

  // Fallback to Mock DB
  try {
    const body = await request.json().catch(() => ({}));
    const { reaction } = body;
    if (reaction && VALID_REACTIONS.includes(reaction)) {
      const updated = reactToTopic(slug, reaction);
      if (updated) {
        return NextResponse.json({ success: true, reactions: updated.reactions });
      }
    }
  } catch (err) {
    console.error(`POST /api/topics/${slug}/react: Mock reaction processing failed`, err);
  }

  return NextResponse.json({ error: "Failed to process reaction" }, { status: 500 });
}
