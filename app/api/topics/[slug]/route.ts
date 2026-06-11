import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getTopicBySlug } from "@/lib/mockDb";

export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const { slug } = params;
  const hasSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (hasSupabase) {
    try {
      const supabase = createClient();
      
      // Get the talk/topic details
      const { data: talk, error: talkError } = await supabase
        .from("talks")
        .select(`
          id,
          title,
          slug,
          description,
          views,
          likes,
          created_at,
          categories (
            name,
            color
          ),
          profiles (
            username,
            avatar_url,
            bio
          )
        `)
        .eq("slug", slug)
        .single();

      if (!talkError && talk) {
        // Fetch reactions
        const { data: rxData, error: rxError } = await supabase
          .from("talk_reactions")
          .select("inspired, curious, challenged, moved")
          .eq("talk_id", talk.id)
          .single();

        let reactions = rxData;
        if (rxError || !reactions) {
          // Initialize reactions if missing
          const defaultRx = { talk_id: talk.id, inspired: 0, curious: 0, challenged: 0, moved: 0 };
          await supabase.from("talk_reactions").insert(defaultRx);
          reactions = { inspired: 0, curious: 0, challenged: 0, moved: 0 };
        }

        // Fetch subtopic seeds
        const { data: subtopicRows } = await supabase
          .from("subtopic_seeds")
          .select("title")
          .eq("parent_talk_id", talk.id);

        const subtopics = subtopicRows ? subtopicRows.map((s: { title: string }) => s.title) : [];

        // Fetch meanings
        const { data: mnData, error: mnError } = await supabase
          .from("topic_meanings")
          .select("philosophical, scientific, historical, cultural, status, created_at")
          .eq("talk_id", talk.id)
          .single();

        let meanings = mnData;

        // If meanings are missing, trigger generation (simulated)
        if (mnError || !meanings) {
          const newMeanings = {
            talk_id: talk.id,
            philosophical: "",
            scientific: "",
            historical: "",
            cultural: "",
            status: "generating",
            created_at: new Date().toISOString()
          };
          await supabase.from("topic_meanings").insert(newMeanings);
          meanings = {
            philosophical: "",
            scientific: "",
            historical: "",
            cultural: "",
            status: "generating",
            created_at: new Date().toISOString()
          };
        } else if (meanings.status === "generating") {
          // If status is generating, complete it after 6 seconds
          const elapsed = (Date.now() - new Date(meanings.created_at).getTime()) / 1000;
          if (elapsed >= 6) {
            // Complete the meanings
            let philosophical = `Understanding ${talk.title} through a philosophical lens reveals a profound connection to unified consciousness. It suggests that our material advancements must align with deeper self-awareness and ethical duty to ensure sustainable progress.`;
            let scientific = `Scientific analysis of ${talk.title} reveals emerging mechanical principles that challenge traditional reductionist models. Through mathematical and empirical optimization, it offers highly efficient solutions for sustainable engineering.`;
            let historical = `Historical precedents of ${talk.title} go back to early Indian intellectual movements, where scholars integrated systemic research with cosmological models, creating complex systems of education and trade.`;
            let cultural = `Culturally, ${talk.title} fosters community integration and reverence. It encourages a shift from simple consumption to thoughtful interaction, grounding modern innovation in shared heritage and social responsibility.`;

            if (slug === "dharmic-finance") {
              philosophical = "Wealth is historically viewed in India as 'Lakshmi'—a dynamic, flowing energy of prosperity. Bounding financial systems with Dharma means capital cannot be hoarded to extract usury (interest). Prosperity is measured by how effectively wealth circulates to maintain ecological and social harmony.";
              scientific = "Decentralized barter protocols use smart contract matrices that clear trades peer-to-peer without central clearinghouses. It implements state-channel networks that match mutual needs transitively, establishing multi-party barter loops that execute atomically.";
              historical = "For centuries, the Indian subcontinent operated under 'Shrenis' (ancient merchant guilds). They ran decentralized banking networks, issued credit of trust, and maintained community welfare systems. They operated independently of kings, ensuring trade resilience during political shifts.";
              cultural = "Dharmic finance re-anchors our transactions in mutual trust and gratitude rather than clinical transactions. It values relationship capital (Sambandha) and uses local reputation tokens to reward support for community work, fostering a culture of collective wealth.";
            } else if (slug === "prakriti-systems") {
              philosophical = "Prakriti is nature's active, creative intelligence. Traditional systems recognize that intelligence is not unique to human brains, but exists everywhere. Technology should not conquer nature, but integrate as a conscious participant, treating biological ecosystems as computing siblings.";
              scientific = "By utilizing mycelial pathways and fungal hyphae as electrical logic gates, these systems translate light and nutrient intake into computational operations. Living systems are powered by photosynthesis, resulting in bio-computers that are carbon-negative and biodegradable.";
              historical = "Traditional agrarian systems in India developed deep understandings of polyculture and ecological indicator species, predicting rainfall and soil quality. Sacred groves (Deorais) functioned as ancient biodiversity reserves and natural laboratories for sustainable resources.";
              cultural = "Co-existing with living computers encourages a culture of stewardship rather than consumption. It calls for rituals of gratitude (Bhuta Yajna) for the systems that support us, transforming the tech workspace into a sanctuary of ecological awareness.";
            }

            const updatedMeanings = {
              philosophical,
              scientific,
              historical,
              cultural,
              status: "completed"
            };

            await supabase
              .from("topic_meanings")
              .update(updatedMeanings)
              .eq("talk_id", talk.id);

            meanings = {
              ...meanings,
              ...updatedMeanings
            };
          }
        }

        // Resolve categories and profiles safely
        const categories = talk.categories as unknown as { name: string; color: string | null } | { name: string; color: string | null }[] | null;
        const categoryData = Array.isArray(categories) ? categories[0] : categories;

        const profiles = talk.profiles as unknown as { username: string; bio: string | null } | { username: string; bio: string | null }[] | null;
        const profileData = Array.isArray(profiles) ? profiles[0] : profiles;

        // Return the full topic payload
        return NextResponse.json({
          id: talk.id,
          title: talk.title,
          slug: talk.slug,
          description: talk.description || "",
          category: categoryData?.name || "General",
          categoryColor: categoryData?.color || "#A020F0",
          author: profileData?.username || "Anonymous",
          designation: profileData?.bio || "Visionary Contributor",
          views: talk.views || 0,
          likes: talk.likes || 0,
          created_at: talk.created_at,
          reactions,
          subtopics,
          meanings
        });
      }
    } catch (err) {
      console.error(`GET /api/topics/${slug}: Supabase failed, falling back to mock DB`, err);
    }
  }

  // Fallback to Mock DB
  const topic = getTopicBySlug(slug);
  if (!topic) {
    return NextResponse.json({ error: "Topic not found" }, { status: 404 });
  }

  return NextResponse.json(topic);
}
