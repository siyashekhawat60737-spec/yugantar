import React from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

interface Submission {
  id: string;
  title: string;
  category: string;
  categoryColor: string;
  upvotes: number;
  slug: string;
}

const MOCK_SUBMISSIONS: Submission[] = [
  {
    id: "sub-1",
    title: "Unlocking the Quantum Vedas: Algorithms of the Future",
    category: "Science",
    categoryColor: "#FF5722",
    upvotes: 142,
    slug: "quantum-vedas",
  },
  {
    id: "sub-2",
    title: "The Architecture of Prana: Designing Bio-Harmonious Megacities",
    category: "Future",
    categoryColor: "#FFB300",
    upvotes: 98,
    slug: "prana-architecture",
  },
  {
    id: "sub-3",
    title: "Decolonizing AI: Culturing Algorithms with Dharmic Ethics",
    category: "Philosophy",
    categoryColor: "#FF2D78",
    upvotes: 210,
    slug: "decolonizing-ai",
  },
  {
    id: "sub-4",
    title: "The Sound of Prana: Sonic Therapeutics in Indian Classical Ragas",
    category: "Art",
    categoryColor: "#A020F0",
    upvotes: 85,
    slug: "sonic-therapeutics",
  },
  {
    id: "sub-5",
    title: "Dharmic Finance: Scaling Decentralized Barter Protocols",
    category: "Economics",
    categoryColor: "#FFB300",
    upvotes: 104,
    slug: "dharmic-finance",
  },
  {
    id: "sub-6",
    title: "Prakriti Systems: Organic Bio-Computers in the Next Yuga",
    category: "Nature",
    categoryColor: "#FF5722",
    upvotes: 93,
    slug: "prakriti-systems",
  },
];

interface DbCategory {
  name: string;
  color: string | null;
}

interface DbTalk {
  id: string;
  title: string;
  slug: string;
  likes: number;
  categories: DbCategory | null;
}

async function getRecentSubmissions(): Promise<Submission[]> {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return MOCK_SUBMISSIONS;
    }
    
    const supabase = createClient();
    const { data, error } = await supabase
      .from("talks")
      .select(`
        id,
        title,
        slug,
        likes,
        categories (
          name,
          color
        )
      `)
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(6);

    if (error || !data || data.length === 0) {
      return MOCK_SUBMISSIONS;
    }

    const queryData = data as unknown as DbTalk[];

    return queryData.map((t) => ({
      id: t.id,
      title: t.title,
      category: t.categories?.name || "General",
      categoryColor: t.categories?.color || "#A020F0",
      upvotes: t.likes || 0,
      slug: t.slug,
    }));
  } catch (err) {
    console.error("RecentSubmissions: Failed to fetch from Supabase, returning mock data", err);
    return MOCK_SUBMISSIONS;
  }
}

export async function RecentSubmissions() {
  const submissions = await getRecentSubmissions();

  return (
    <section className="py-24 px-6 bg-[#0A0A0F] relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-brand-violet/5 blur-[130px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Section Title */}
        <div className="mb-16 text-center">
          <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-brand-pink block mb-2">
            Fresh Viewpoints
          </span>
          <h2 className="text-3xl md:text-5xl font-black text-white font-playfair inline-block relative pb-4">
            Recent Submissions
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-24 h-[3px] bg-gradient-to-r from-brand-pink to-brand-violet" />
          </h2>
          <p className="text-sm font-dmsans text-neutral-400 mt-4 max-w-xl mx-auto">
            Explore the latest thoughts submitted by the Yugantar community. Upvote ideas that shift the current epoch.
          </p>
        </div>

        {/* Masonry CSS Column Grid */}
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6 max-w-7xl mx-auto">
          {submissions.map((submission) => (
            <div
              key={submission.id}
              className="break-inside-avoid mb-6 relative group rounded-2xl border border-white/5 bg-[#111118]/80 backdrop-blur-xl p-6 transition-all duration-300 hover:scale-[1.02] hover:border-white/10 hover:shadow-2xl hover:shadow-brand-purple/5"
            >
              {/* Category Badge */}
              <div className="flex items-center gap-2 mb-4">
                <span
                  className="px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider text-[#0A0A0F]"
                  style={{ backgroundColor: submission.categoryColor }}
                >
                  {submission.category}
                </span>
              </div>

              {/* Title */}
              <h3 className="font-playfair text-lg sm:text-xl font-bold text-white mb-5 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-brand-pink group-hover:to-brand-orange transition-all duration-300">
                {submission.title}
              </h3>

              {/* Card Footer with Upvote Count & Explore Button */}
              <div className="flex items-center justify-between pt-4 border-t border-white/5">
                <div className="flex items-center gap-1.5 text-neutral-400">
                  <Heart size={14} className="text-brand-pink fill-brand-pink/20 group-hover:fill-brand-pink transition-all duration-300" />
                  <span className="text-xs font-semibold font-dmsans">{submission.upvotes} Upvotes</span>
                </div>

                {/* Explore button with gradient styling */}
                <Link
                  href={`/topics/${submission.slug}`}
                  className="relative p-[1.5px] rounded-full bg-gradient-to-r from-brand-pink to-brand-violet hover:scale-105 transition-transform duration-300 overflow-hidden"
                >
                  <div className="px-5 py-1.5 bg-[#111118] text-[10px] font-bold uppercase tracking-wider text-neutral-300 rounded-full transition-colors hover:text-white">
                    Explore
                  </div>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
