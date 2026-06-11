import { Metadata } from "next";
import { getTopicBySlug } from "@/lib/mockDb";
import { createClient } from "@/lib/supabase/server";
import TopicPortalClient from "./TopicPortalClient";
import { notFound } from "next/navigation";

interface PageProps {
  params: {
    slug: string;
  };
}

async function getTopicData(slug: string) {
  const hasSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (hasSupabase) {
    try {
      const supabase = createClient();
      const { data: talk } = await supabase
        .from("talks")
        .select(`
          id,
          title,
          slug,
          description,
          views,
          likes,
          tags,
          created_at,
          ai_explanation,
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

      if (talk) {
        // Fetch reactions
        const { data: reactions } = await supabase
          .from("talk_reactions")
          .select("inspired, curious, challenged, moved")
          .eq("talk_id", talk.id)
          .single();

        // Fetch subtopics
        const { data: subtopicRows } = await supabase
          .from("subtopic_seeds")
          .select("title")
          .eq("parent_talk_id", talk.id);

        // Fetch community perspectives
        const { data: perspectives } = await supabase
          .from("community_perspectives")
          .select(`
            id,
            topic_id,
            title,
            content,
            excerpt,
            reading_time,
            created_at,
            profiles (
              username,
              avatar_url,
              bio
            )
          `)
          .eq("topic_id", talk.id);

        const formattedPerspectives = perspectives ? perspectives.map((p: any) => ({
          id: p.id,
          topic_id: p.topic_id,
          author: p.profiles?.username || "Anonymous",
          authorAvatar: p.profiles?.avatar_url || "from-pink-500 to-rose-600",
          authorBio: p.profiles?.bio || "Intellectual Contributor",
          title: p.title,
          content: p.content,
          excerpt: p.excerpt,
          reading_time: p.reading_time,
          created_at: p.created_at
        })) : [];

        // Fetch categories
        const categoryData = Array.isArray(talk.categories) ? talk.categories[0] : talk.categories;
        const profileData = Array.isArray(talk.profiles) ? talk.profiles[0] : talk.profiles;

        return {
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
          tags: talk.tags || [],
          reactions: reactions || { inspired: 0, curious: 0, challenged: 0, moved: 0 },
          subtopics: subtopicRows ? subtopicRows.map((s: any) => s.title) : [],
          meanings: undefined, // Phase 2 replaces meanings with AI Explanation & Community perspectives
          ai_explanation: talk.ai_explanation || undefined,
          perspectives: formattedPerspectives
        };
      }
    } catch (err) {
      console.error("Server component fetch failed, falling back to mock DB", err);
    }
  }

  // Fallback to local Mock DB
  const topic = getTopicBySlug(slug);
  if (topic) {
    return {
      ...topic,
      // Map to ensure default arrays
      tags: topic.tags || [],
      subtopics: topic.subtopics || [],
      perspectives: topic.perspectives || []
    };
  }

  return null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const topic = await getTopicData(params.slug);

  if (!topic) {
    return {
      title: "Topic Not Found — Yugantar",
      description: "This Yugantar topic could not be located in the Akashic index."
    };
  }

  const ogImageUrl = `/api/og?title=${encodeURIComponent(topic.title)}&category=${encodeURIComponent(topic.category)}`;

  return {
    title: `${topic.title} — Yugantar`,
    description: topic.description,
    openGraph: {
      title: topic.title,
      description: topic.description,
      type: "article",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: topic.title
        }
      ]
    },
    twitter: {
      card: "summary_large_image",
      title: topic.title,
      description: topic.description,
      images: [ogImageUrl]
    }
  };
}

export default async function Page({ params }: PageProps) {
  const topic = await getTopicData(params.slug);

  if (!topic) {
    notFound();
  }

  return <TopicPortalClient initialTopic={topic} slug={params.slug} />;
}
