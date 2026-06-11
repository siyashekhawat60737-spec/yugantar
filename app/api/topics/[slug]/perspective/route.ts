import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { addPerspectiveToTopic } from "@/lib/mockDb";

export async function POST(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const { slug } = params;

  try {
    const body = await request.json();
    const { title, content, author, authorBio } = body;

    if (!title || !content || !author) {
      return NextResponse.json({ error: "Missing required perspective fields" }, { status: 400 });
    }

    const hasSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (hasSupabase) {
      try {
        const supabase = createClient();
        
        // Find the talk/topic id
        const { data: talk, error: talkError } = await supabase
          .from("talks")
          .select("id")
          .eq("slug", slug)
          .single();

        if (talkError || !talk) {
          return NextResponse.json({ error: "Topic not found" }, { status: 404 });
        }

        // Standard profiles lookup / fallback insertion
        const { data: { user } } = await supabase.auth.getUser();
        let authorId: string;

        if (user) {
          authorId = user.id;
        } else {
          // If no active auth session, look up or use a mock profile id.
          // For demo purposes, we fetch the first profile from database
          const { data: profiles } = await supabase.from("profiles").select("id").limit(1);
          if (profiles && profiles.length > 0) {
            authorId = profiles[0].id;
          } else {
            return NextResponse.json({ error: "No profile found to associate with perspective" }, { status: 400 });
          }
        }

        const excerpt = content.replace(/[#*`\n]/g, " ").substring(0, 120) + "...";
        const readingTime = Math.max(2, Math.ceil(content.split(" ").length / 200));

        const { data: newPerspective, error: insertError } = await supabase
          .from("community_perspectives")
          .insert({
            topic_id: talk.id,
            author_id: authorId,
            title: title.trim(),
            content: content.trim(),
            excerpt,
            reading_time: readingTime
          })
          .select()
          .single();

        if (insertError) {
          throw insertError;
        }

        return NextResponse.json({ success: true, perspective: newPerspective });
      } catch (err) {
        console.error("Supabase perspective save failed, falling back to mock DB", err);
      }
    }

    // Fallback to Mock DB
    const added = addPerspectiveToTopic(slug, {
      title: title.trim(),
      content: content.trim(),
      author: author.trim(),
      authorBio: (authorBio || "Intellectual Contributor").trim()
    });

    if (added) {
      return NextResponse.json({ success: true, perspective: added });
    }

    return NextResponse.json({ error: "Failed to save perspective" }, { status: 500 });
  } catch (err) {
    console.error("Failed to post community perspective:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
