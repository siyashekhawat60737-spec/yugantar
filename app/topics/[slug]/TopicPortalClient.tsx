"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { useCompletion } from "@ai-sdk/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Share2,
  Bookmark,
  Heart,
  Check,
  Eye,
  Loader2,
  Sparkles,
  Send,
  X,
  Plus,
  BookOpen,
  ArrowRight,
  Bold,
  Italic,
  Code as CodeIcon,
  Link as LinkIcon,
  List,
  Compass
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface MockPerspective {
  id: string;
  topic_id: string;
  author: string;
  authorAvatar: string;
  authorBio: string;
  title: string;
  content: string;
  excerpt: string;
  reading_time: number;
  created_at: string;
}

interface TopicData {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  categoryColor: string;
  author: string;
  designation: string;
  views: number;
  likes: number;
  created_at: string;
  tags: string[];
  reactions: {
    inspired: number;
    curious: number;
    challenged: number;
    moved: number;
  };
  subtopics: string[];
  ai_explanation?: {
    simpleWords: string;
    biggerPicture: string;
    whyNow: string;
  };
  perspectives: MockPerspective[];
}

interface RelatedTopic {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  categoryColor: string;
  views: number;
  likes: number;
}

interface TopicPortalClientProps {
  initialTopic: TopicData;
  slug: string;
}

// Dynamic partial JSON parsing helper
function parsePartialJson(jsonStr: string) {
  let simpleWords = "";
  let biggerPicture = "";
  let whyNow = "";

  try {
    const parsed = JSON.parse(jsonStr.trim());
    return {
      simpleWords: parsed.simpleWords || "",
      biggerPicture: parsed.biggerPicture || "",
      whyNow: parsed.whyNow || ""
    };
  } catch (e) {
    // Regex matches text inside quotes after keys
    const simpleMatch = jsonStr.match(/"simpleWords"\s*:\s*"(.*?)(?:"|$)/s);
    const biggerMatch = jsonStr.match(/"biggerPicture"\s*:\s*"(.*?)(?:"|$)/s);
    const whyMatch = jsonStr.match(/"whyNow"\s*:\s*"(.*?)(?:"|$)/s);

    const clean = (str: string) => {
      return str
        .replace(/\\n/g, "\n")
        .replace(/\\"/g, '"')
        .replace(/\\t/g, "\t")
        .replace(/\\/g, "");
    };

    if (simpleMatch) simpleWords = clean(simpleMatch[1]);
    if (biggerMatch) biggerPicture = clean(biggerMatch[1]);
    if (whyMatch) whyNow = clean(whyMatch[1]);

    return { simpleWords, biggerPicture, whyNow };
  }
}

export default function TopicPortalClient({ initialTopic, slug }: TopicPortalClientProps) {
  const [topic, setTopic] = useState<TopicData>(initialTopic);
  const [related, setRelated] = useState<RelatedTopic[]>([]);
  const [upvoted, setUpvoted] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // Community Perspectives States
  const [perspectives, setPerspectives] = useState<MockPerspective[]>(initialTopic.perspectives || []);
  const [isSlideOverOpen, setIsSlideOverOpen] = useState(false);
  const [perspectiveTitle, setPerspectiveTitle] = useState("");
  const [perspectiveContent, setPerspectiveContent] = useState("");
  const [perspectiveAuthor, setPerspectiveAuthor] = useState("");
  const [perspectiveBio, setPerspectiveBio] = useState("");
  const [submittingPerspective, setSubmittingPerspective] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [sessionUser, setSessionUser] = useState<any>(null);

  // Vercel AI SDK useCompletion
  const { completion, complete, isLoading: aiLoading } = useCompletion({
    api: "/api/ai/explain",
    onFinish: (prompt, completionVal) => {
      try {
        const parsed = parsePartialJson(completionVal);
        if (parsed.simpleWords || parsed.biggerPicture || parsed.whyNow) {
          setTopic((prev) => ({
            ...prev,
            ai_explanation: parsed
          }));
        }
      } catch (err) {
        console.error("AI explanation compilation parse failed", err);
      }
    }
  });

  // Check Supabase Auth session & dynamic bookmark checks
  useEffect(() => {
    const supabase = createClient();
    
    // Auth Session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSessionUser(session?.user || null);
      if (session?.user) {
        syncBookmarks(session.user.id);
      }
    });

    // Check localStorage bookmarks
    if (typeof window !== "undefined") {
      const bookmarks = JSON.parse(localStorage.getItem("yugantar_bookmarks") || "[]");
      setBookmarked(bookmarks.includes(slug));
      
      const upvotes = JSON.parse(localStorage.getItem("yugantar_upvotes") || "[]");
      setUpvoted(upvotes.includes(slug));
    }
  }, [slug]);

  // Sync localStorage bookmarks to Supabase if logged in
  const syncBookmarks = async (userId: string) => {
    try {
      const supabase = createClient();
      const local = JSON.parse(localStorage.getItem("yugantar_bookmarks") || "[]");
      
      // Fetch user's active database bookmarks
      const { data: dbBookmarks } = await supabase
        .from("user_bookmarks")
        .select("talk_id, talks(slug)");

      const dbSlugs = dbBookmarks ? dbBookmarks.map((b: any) => b.talks?.slug).filter(Boolean) : [];

      // Write any missing local bookmarks to DB
      for (const s of local) {
        if (!dbSlugs.includes(s) && s === slug) {
          await supabase.from("user_bookmarks").insert({
            user_id: userId,
            talk_id: topic.id
          });
        }
      }

      if (dbSlugs.includes(slug)) {
        setBookmarked(true);
      }
    } catch (e) {
      console.error("Bookmarks sync error:", e);
    }
  };

  // Fetch AI explainer on mount if not cached
  useEffect(() => {
    if (!topic.ai_explanation && !aiLoading && !completion) {
      complete("", {
        body: {
          topicTitle: topic.title,
          topicDescription: topic.description,
          slug
        }
      });
    }
  }, [topic, slug, complete, aiLoading, completion]);

  // Fetch Related Topics
  useEffect(() => {
    const fetchRelated = async () => {
      try {
        const queryTags = topic.tags && topic.tags.length > 0 ? topic.tags.join(",") : "";
        const res = await fetch(`/api/topics?exclude=${slug}&tags=${queryTags}`);
        if (res.ok) {
          const data = await res.json();
          setRelated(data);
        }
      } catch (err) {
        console.error("Sidebar tags lookup failed:", err);
      }
    };
    if (slug) {
      fetchRelated();
    }
  }, [slug, topic.tags]);

  // Parse text streaming chunks
  const aiExplanation = useMemo(() => {
    if (topic.ai_explanation) return topic.ai_explanation;
    if (completion) return parsePartialJson(completion);
    return { simpleWords: "", biggerPicture: "", whyNow: "" };
  }, [topic.ai_explanation, completion]);

  // Upvote/Likes action
  const handleUpvote = async () => {
    if (upvoted) return;

    // Optimistic UI updates
    setUpvoted(true);
    setTopic((prev) => ({ ...prev, likes: prev.likes + 1 }));

    if (typeof window !== "undefined") {
      const upvotes = JSON.parse(localStorage.getItem("yugantar_upvotes") || "[]");
      upvotes.push(slug);
      localStorage.setItem("yugantar_upvotes", JSON.stringify(upvotes));
    }

    try {
      await fetch(`/api/topics/${slug}/react`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reaction: "inspired" }) // inspired increases likes
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Bookmark toggler
  const handleBookmark = async () => {
    const nextState = !bookmarked;
    setBookmarked(nextState);

    if (typeof window !== "undefined") {
      let bookmarks = JSON.parse(localStorage.getItem("yugantar_bookmarks") || "[]");
      if (nextState) {
        if (!bookmarks.includes(slug)) bookmarks.push(slug);
      } else {
        bookmarks = bookmarks.filter((b: string) => b !== slug);
      }
      localStorage.setItem("yugantar_bookmarks", JSON.stringify(bookmarks));
    }

    // Supabase sync if session is active
    if (sessionUser) {
      try {
        const supabase = createClient();
        if (nextState) {
          await supabase.from("user_bookmarks").insert({
            user_id: sessionUser.id,
            talk_id: topic.id
          });
        } else {
          await supabase
            .from("user_bookmarks")
            .delete()
            .eq("user_id", sessionUser.id)
            .eq("talk_id", topic.id);
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Copy share link
  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Markdown editor insertion
  const insertMarkdown = (syntax: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const before = text.substring(0, start);
    const after = text.substring(end, text.length);
    const selected = text.substring(start, end);

    let newText = "";
    if (syntax === "bold") newText = `**${selected || "bold text"}**`;
    else if (syntax === "italic") newText = `*${selected || "italic text"}*`;
    else if (syntax === "code") newText = `\`${selected || "code"}\``;
    else if (syntax === "link") newText = `[${selected || "link text"}](https://example.com)`;
    else if (syntax === "list") newText = `\n- ${selected || "list item"}`;

    setPerspectiveContent(before + newText + after);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + newText.length, start + newText.length);
    }, 10);
  };

  // Perspective submission
  const handlePerspectiveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!perspectiveTitle.trim() || !perspectiveContent.trim() || !perspectiveAuthor.trim() || submittingPerspective) return;

    setSubmittingPerspective(true);

    try {
      const res = await fetch(`/api/topics/${slug}/perspective`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: perspectiveTitle.trim(),
          content: perspectiveContent.trim(),
          author: perspectiveAuthor.trim(),
          authorBio: perspectiveBio.trim() || "Independent Scholar"
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.perspective) {
          setPerspectives((prev) => [data.perspective, ...prev]);
          // Reset form fields
          setPerspectiveTitle("");
          setPerspectiveContent("");
          setPerspectiveAuthor("");
          setPerspectiveBio("");
          setIsSlideOverOpen(false);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingPerspective(false);
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "June 8, 2026";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  };

  const twitterShareUrl = typeof window !== "undefined"
    ? `https://twitter.com/intent/tweet?text=${encodeURIComponent("Check out this paradigm-shifting idea: " + topic.title)}&url=${encodeURIComponent(window.location.href)}`
    : "#";

  return (
    <div className="flex-grow bg-[#0A0A0F] pb-32 text-neutral-300 min-h-screen relative overflow-hidden">
      
      {/* Decorative meshes */}
      <div className="absolute top-[10%] left-[-15%] w-[60vw] h-[60vw] rounded-full bg-brand-violet/5 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[-15%] w-[60vw] h-[60vw] rounded-full bg-brand-pink/5 blur-[150px] pointer-events-none" />

      {/* HERO SECTION */}
      <section className="relative w-full py-28 md:py-36 px-6 bg-[#07070B] overflow-hidden border-b border-white/5 flex flex-col items-center justify-center">
        {/* Full-width dynamic mesh cover layer */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-neutral-950/80 z-10" />
          <div className="absolute inset-0 bg-gradient-to-tr from-[#FF2D78]/15 via-[#A020F0]/20 to-[#FF5722]/10 mix-blend-color-dodge opacity-60" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-brand-purple/15 via-transparent to-transparent opacity-80" />
        </div>

        {/* Hero Content */}
        <div className="max-w-5xl mx-auto text-center relative z-20 flex flex-col items-center gap-6 md:gap-8">
          {/* Category Badges & tags */}
          <div className="flex flex-wrap justify-center items-center gap-3">
            <span className="px-3.5 py-1 text-[10px] font-black uppercase tracking-[0.2em] rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-white shadow-sm">
              {topic.category}
            </span>
            {topic.tags && topic.tags.map((tag) => (
              <span key={tag} className="px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-neutral-400 border border-white/5 bg-[#111118]/50 rounded-md">
                #{tag}
              </span>
            ))}
          </div>

          {/* Title in Playfair Display (56px) */}
          <h1 className="font-playfair text-3xl sm:text-5xl md:text-6xl lg:text-[56px] font-black text-white leading-tight tracking-tight max-w-4xl drop-shadow-2xl font-black">
            {topic.title}
          </h1>

          {/* Author info pill, date, reading time */}
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-semibold tracking-wider text-neutral-400 uppercase">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-brand-pink to-brand-violet flex items-center justify-center text-[10px] font-black text-white">
                {topic.author.charAt(0)}
              </div>
              <span>By <span className="text-white font-bold">{topic.author}</span></span>
            </div>
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-700" />
            <span>{formatDate(topic.created_at)}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-700" />
            <span className="flex items-center gap-1"><BookOpen size={12} /> 6 min read</span>
          </div>

          {/* Action buttons (prominent center-bottom of hero) */}
          <div className="flex items-center justify-center gap-4 mt-6">
            
            {/* Prominent Upvote Button */}
            <button
              onClick={handleUpvote}
              disabled={upvoted}
              className={`px-8 py-3.5 rounded-full border text-xs font-bold uppercase tracking-widest flex items-center gap-2.5 transition-all duration-300 shadow-lg ${
                upvoted
                  ? "bg-brand-pink/20 border-brand-pink/40 text-brand-pink shadow-brand-pink/10"
                  : "bg-white/5 border-white/10 text-neutral-200 hover:text-white hover:border-brand-pink/40 hover:bg-brand-pink/5 hover:scale-[1.03]"
              }`}
            >
              {upvoted ? (
                <>
                  <Check size={14} className="stroke-[3px]" />
                  <span>Upvoted ({topic.likes})</span>
                </>
              ) : (
                <>
                  <Heart size={14} className="fill-transparent group-hover:fill-brand-pink" />
                  <span>Upvote Topic ({topic.likes})</span>
                </>
              )}
            </button>

            {/* Share link + Twitter */}
            <button
              onClick={handleShare}
              className="p-3.5 rounded-full border border-white/10 bg-white/5 text-neutral-300 hover:text-white hover:border-white/20 hover:scale-[1.03] transition-all"
              title="Copy link to clipboard"
            >
              {copied ? <Check size={16} className="text-brand-pink stroke-[3px]" /> : <Share2 size={16} />}
            </button>

            <a
              href={twitterShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3.5 rounded-full border border-white/10 bg-white/5 text-xs font-bold uppercase tracking-wider text-neutral-300 hover:text-white hover:border-white/20 transition-all flex items-center gap-1.5"
            >
              Tweet
            </a>

          </div>
        </div>
      </section>

      {/* PORTAL MAIN CONTENT */}
      <section className="max-w-7xl mx-auto px-6 py-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Main Reading Area (lg:col-span-8) */}
          <div className="lg:col-span-8 flex flex-col gap-14">

            {/* "WHAT IT MEANS" — SIGNATURE GLOWING PANEL */}
            <div className="relative rounded-3xl p-1 px-1 bg-white/5 overflow-hidden transition-all duration-500 shadow-2xl">
              
              {/* Glowing Yugantar border */}
              <div className="absolute inset-0 bg-gradient-to-r from-brand-pink via-brand-violet to-brand-orange -z-10 opacity-70" />

              <div className="relative p-8 sm:p-10 bg-[#111118]/95 rounded-[22px] z-10 flex flex-col gap-8">
                
                {/* Header panel */}
                <div className="flex items-center justify-between border-b border-white/5 pb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-brand-pink/10 flex items-center justify-center text-brand-pink animate-pulse">
                      <Sparkles size={16} />
                    </div>
                    <h2 className="font-playfair text-2xl font-black text-white tracking-tight uppercase">
                      What This Means
                    </h2>
                  </div>
                  
                  {/* Streaming indicator */}
                  {(aiLoading && !aiExplanation.simpleWords) && (
                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-brand-pink animate-pulse">
                      <Loader2 size={12} className="animate-spin" />
                      <span>Thinking across eras...</span>
                    </div>
                  )}
                </div>

                {/* Shimmer loading skeleton */}
                {(aiLoading && !aiExplanation.simpleWords) ? (
                  <div className="space-y-6 animate-pulse">
                    <div className="h-5 w-40 bg-neutral-800 rounded-md" />
                    <div className="space-y-2">
                      <div className="h-4 w-full bg-neutral-800 rounded-md" />
                      <div className="h-4 w-[95%] bg-neutral-800 rounded-md" />
                      <div className="h-4 w-[80%] bg-neutral-800 rounded-md" />
                    </div>
                    <div className="h-5 w-48 bg-neutral-800 rounded-md mt-6" />
                    <div className="space-y-2">
                      <div className="h-4 w-full bg-neutral-800 rounded-md" />
                      <div className="h-4 w-[90%] bg-neutral-800 rounded-md" />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-8">
                    
                    {/* Section 1: In Simple Words */}
                    {aiExplanation.simpleWords && (
                      <div className="flex flex-col gap-3">
                        <h3 className="text-xs uppercase font-black tracking-widest text-brand-pink">
                          1. In Simple Words
                        </h3>
                        <p className="font-sans text-[17px] leading-[1.8] text-white font-medium pl-4 border-l-2 border-brand-pink">
                          {aiExplanation.simpleWords}
                        </p>
                      </div>
                    )}

                    {/* Section 2: The Bigger Picture */}
                    {aiExplanation.biggerPicture && (
                      <div className="flex flex-col gap-3">
                        <h3 className="text-xs uppercase font-black tracking-widest text-brand-violet">
                          2. The Bigger Picture
                        </h3>
                        <div className="font-sans text-sm sm:text-base leading-[1.8] text-neutral-300 space-y-4">
                          {aiExplanation.biggerPicture.split("\n\n").map((para, idx) => (
                            <p key={idx}>{para}</p>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Section 3: Why It Matters Now */}
                    {aiExplanation.whyNow && (
                      <div className="flex flex-col gap-3">
                        <h3 className="text-xs uppercase font-black tracking-widest text-brand-orange">
                          3. Why It Matters Now
                        </h3>
                        <div className="font-sans text-sm sm:text-base leading-[1.8] text-neutral-300 space-y-4">
                          {aiExplanation.whyNow.split("\n\n").map((para, idx) => (
                            <p key={idx}>{para}</p>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                )}
              </div>
            </div>

            {/* COMMUNITY PERSPECTIVES SECTION */}
            <div className="flex flex-col gap-8 mt-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div>
                  <h2 className="font-playfair text-2xl font-black text-white tracking-tight uppercase">
                    Community Perspectives
                  </h2>
                  <p className="text-xs text-neutral-500 mt-1">Sovereign insights shared by Yugantar scholars.</p>
                </div>

                <button
                  onClick={() => setIsSlideOverOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-brand-pink/40 hover:bg-brand-pink/5 text-xs font-bold uppercase tracking-wider text-white transition-all flex items-center gap-1.5 active:scale-95 shadow-md"
                >
                  <Plus size={14} />
                  <span>Add Perspective</span>
                </button>
              </div>

              {/* Perspectives List */}
              <AnimatePresence>
                {perspectives.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/10 p-12 text-center flex flex-col items-center gap-3">
                    <BookOpen size={24} className="text-neutral-600" />
                    <h4 className="text-sm font-bold text-neutral-300 uppercase tracking-wider">No Perspectives Shared Yet</h4>
                    <p className="text-xs text-neutral-500 max-w-sm leading-relaxed">Be the first to provide a localized lens, computational analysis, or cultural framework for this idea.</p>
                    <button
                      onClick={() => setIsSlideOverOpen(true)}
                      className="text-xs font-bold text-brand-pink uppercase tracking-widest border-b border-brand-pink/50 hover:border-brand-pink transition-colors mt-2"
                    >
                      Write a Perspective &rarr;
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6">
                    {perspectives.map((p) => (
                      <motion.div
                        key={p.id}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-6 rounded-2xl border border-white/5 bg-[#111118]/60 backdrop-blur-xl hover:border-white/10 hover:shadow-2xl transition-all flex flex-col gap-4 group"
                      >
                        <div className="flex items-center justify-between">
                          {/* Author meta */}
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full bg-gradient-to-tr ${p.authorAvatar || "from-pink-500 to-rose-600"} p-[1px]`}>
                              <div className="w-full h-full rounded-full bg-[#111118] flex items-center justify-center text-[10px] font-black text-white">
                                {p.author.charAt(0)}
                              </div>
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-neutral-200">{p.author}</h4>
                              <p className="text-[10px] text-neutral-500 font-medium">{p.authorBio}</p>
                            </div>
                          </div>
                          
                          <div className="text-[10px] text-neutral-500 font-semibold uppercase">
                            {formatDate(p.created_at)}
                          </div>
                        </div>

                        {/* Title & Content Excerpt */}
                        <div>
                          <h3 className="text-lg font-bold font-playfair text-white mb-2 group-hover:text-brand-pink transition-colors">
                            {p.title}
                          </h3>
                          <p className="text-sm text-neutral-400 leading-relaxed font-sans line-clamp-3">
                            {p.excerpt}
                          </p>
                        </div>

                        {/* Footer tags / Read time */}
                        <div className="flex items-center justify-between pt-3 border-t border-white/5 text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                          <span>{p.reading_time} min read</span>
                          <button
                            onClick={() => {
                              // Focus / display perspective full screen modal
                              alert(`Full Perspective:\n\n${p.content}`);
                            }}
                            className="text-brand-pink group-hover:translate-x-1.5 transition-transform duration-300 inline-flex items-center gap-1.5"
                          >
                            <span>Read Full Insight &rarr;</span>
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Sidebar (lg:col-span-4) */}
          <div className="lg:col-span-4 hidden lg:block">
            <div className="sticky top-28 flex flex-col gap-8">
              
              {/* Related Insights Card list */}
              <div className="rounded-2xl border border-white/5 bg-[#111118]/80 backdrop-blur-xl p-6 shadow-xl">
                <h3 className="text-xs uppercase font-black tracking-widest text-neutral-400 mb-5 pb-3 border-b border-white/5 flex items-center gap-1.5">
                  <Compass size={14} className="text-brand-orange animate-spin-slow" /> Related Ideas
                </h3>
                
                {related.length === 0 ? (
                  <p className="text-xs text-neutral-500 italic">No topics share matching tags.</p>
                ) : (
                  <div className="flex flex-col gap-4">
                    {related.map((item) => (
                      <Link
                        key={item.slug}
                        href={`/topics/${item.slug}`}
                        className="group flex flex-col gap-2 p-3.5 rounded-xl border border-transparent hover:border-white/5 hover:bg-white/5 transition-all duration-300 relative overflow-hidden pl-5"
                      >
                        {/* Gradient left border */}
                        <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-gradient-to-b from-brand-pink to-brand-violet opacity-75 group-hover:w-[4px] transition-all" />
                        
                        <div className="flex justify-between items-center text-[8px] font-black uppercase tracking-wider text-neutral-500">
                          <span>{item.category}</span>
                          <span>{item.likes} upvotes</span>
                        </div>
                        <h4 className="font-playfair text-sm font-bold text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-brand-pink group-hover:to-brand-orange transition-all duration-300 line-clamp-2 leading-snug">
                          {item.title}
                        </h4>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Authors Badge list */}
              <div className="rounded-2xl border border-white/5 bg-[#111118]/80 backdrop-blur-xl p-6 shadow-xl flex flex-col gap-3">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Curators Guild</h4>
                <p className="text-[10px] text-neutral-500 leading-relaxed font-medium">Yugantar curation parameters operate under decentralized peer coordination. Submissions undergo algorithmic dharmic verification prior to indexation.</p>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* FLOATING ACTION BAR (Mobile & Desktop Viewports Bottom) */}
      <div className="fixed bottom-8 left-0 right-0 z-40 flex justify-center px-4 pointer-events-none">
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-[#111118]/90 backdrop-blur-2xl border border-white/10 rounded-full px-5 py-3 shadow-2xl flex items-center gap-4 sm:gap-6 pointer-events-auto shadow-black/80"
        >
          {/* Share */}
          <button
            onClick={handleShare}
            className={`flex items-center gap-1.5 py-1.5 px-4 rounded-full border transition-all text-xs font-bold uppercase tracking-wider ${
              copied
                ? "bg-brand-pink/20 border-brand-pink/40 text-brand-pink"
                : "bg-white/5 border-white/5 text-neutral-400 hover:text-white hover:border-white/15"
            }`}
          >
            {copied ? (
              <>
                <Check size={12} className="stroke-[3px]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Share2 size={12} />
                <span>Share</span>
              </>
            )}
          </button>

          {/* Bookmark */}
          <button
            onClick={handleBookmark}
            className={`flex items-center gap-1.5 py-1.5 px-4 rounded-full border transition-all text-xs font-bold uppercase tracking-wider ${
              bookmarked
                ? "bg-brand-violet/20 border-brand-violet/50 text-white shadow-lg shadow-brand-violet/20"
                : "bg-white/5 border-white/5 text-neutral-400 hover:text-white hover:border-white/15"
            }`}
          >
            <Bookmark size={12} className={bookmarked ? "fill-white text-white" : ""} />
            <span>{bookmarked ? "Bookmarked" : "Bookmark"}</span>
          </button>

          {/* Vote/Like */}
          <button
            onClick={handleUpvote}
            disabled={upvoted}
            className={`flex items-center gap-1.5 py-1.5 px-4 rounded-full border transition-all text-xs font-bold uppercase tracking-wider ${
              upvoted
                ? "bg-brand-pink/20 border-brand-pink/40 text-brand-pink"
                : "bg-gradient-to-r from-brand-pink to-brand-violet text-white border-transparent hover:scale-105"
            }`}
          >
            <Heart size={12} className={upvoted ? "fill-brand-pink text-brand-pink" : ""} />
            <span>{upvoted ? "Upvoted" : "Upvote"}</span>
          </button>
        </motion.div>
      </div>

      {/* PERSPECTIVE ADD SLIDE-OVER PANEL */}
      <AnimatePresence>
        {isSlideOverOpen && (
          <>
            {/* Backdrop Blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSlideOverOpen(false)}
              className="fixed inset-0 bg-neutral-950 z-50 backdrop-blur-sm"
            />

            {/* Slide-over panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 24, stiffness: 220 }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-xl bg-[#0D0D12] border-l border-white/10 z-50 shadow-2xl p-6 sm:p-8 flex flex-col justify-between overflow-y-auto"
            >
              <div className="flex flex-col gap-6">
                
                {/* Header info */}
                <div className="flex items-center justify-between pb-4 border-b border-white/5">
                  <div>
                    <h3 className="font-playfair text-xl font-bold text-white uppercase tracking-tight">Add Your Perspective</h3>
                    <p className="text-[10px] text-neutral-500 mt-0.5">Your perspective will be added directly to Curators community dashboard.</p>
                  </div>
                  <button
                    onClick={() => setIsSlideOverOpen(false)}
                    className="p-2 rounded-full hover:bg-white/5 border border-white/5 text-neutral-400 hover:text-white transition-all"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Form fields */}
                <form onSubmit={handlePerspectiveSubmit} className="flex flex-col gap-5">
                  
                  {/* Title */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Perspective Title</label>
                    <input
                      type="text"
                      value={perspectiveTitle}
                      onChange={(e) => setPerspectiveTitle(e.target.value)}
                      placeholder="E.g., Quantum Decimation of Prime Coordinates"
                      className="w-full px-4 py-3 bg-neutral-900/60 border border-white/10 rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-brand-pink/50 transition-colors font-sans"
                      required
                    />
                  </div>

                  {/* Author Name */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Your Name</label>
                      <input
                        type="text"
                        value={perspectiveAuthor}
                        onChange={(e) => setPerspectiveAuthor(e.target.value)}
                        placeholder="E.g., Elena Rostova"
                        className="w-full px-4 py-3 bg-neutral-900/60 border border-white/10 rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-brand-pink/50 transition-colors font-sans"
                        required
                      />
                    </div>
                    
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Designation / Bio</label>
                      <input
                        type="text"
                        value={perspectiveBio}
                        onChange={(e) => setPerspectiveBio(e.target.value)}
                        placeholder="E.g., Quantum Theorist"
                        className="w-full px-4 py-3 bg-neutral-900/60 border border-white/10 rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-brand-pink/50 transition-colors font-sans"
                      />
                    </div>
                  </div>

                  {/* Markdown Editor */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Markdown Perspective</label>
                      
                      {/* Editor Toolbar */}
                      <div className="flex items-center gap-1 border border-white/5 rounded-lg bg-neutral-900/40 p-0.5">
                        <button
                          type="button"
                          onClick={() => insertMarkdown("bold")}
                          className="p-1.5 rounded hover:bg-white/5 text-neutral-400 hover:text-white transition-colors"
                          title="Bold text"
                        >
                          <Bold size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => insertMarkdown("italic")}
                          className="p-1.5 rounded hover:bg-white/5 text-neutral-400 hover:text-white transition-colors"
                          title="Italic text"
                        >
                          <Italic size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => insertMarkdown("code")}
                          className="p-1.5 rounded hover:bg-white/5 text-neutral-400 hover:text-white transition-colors"
                          title="Code snippet"
                        >
                          <CodeIcon size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => insertMarkdown("link")}
                          className="p-1.5 rounded hover:bg-white/5 text-neutral-400 hover:text-white transition-colors"
                          title="Add link"
                        >
                          <LinkIcon size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => insertMarkdown("list")}
                          className="p-1.5 rounded hover:bg-white/5 text-neutral-400 hover:text-white transition-colors"
                          title="Bullet list"
                        >
                          <List size={12} />
                        </button>
                      </div>
                    </div>

                    <textarea
                      ref={textareaRef}
                      value={perspectiveContent}
                      onChange={(e) => setPerspectiveContent(e.target.value)}
                      placeholder="Use markdown to structure your perspective... Use bold, italic, code block quotes, list items, etc."
                      rows={12}
                      className="w-full px-4 py-3 bg-neutral-900/60 border border-white/10 rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-brand-pink/50 transition-colors font-mono leading-relaxed"
                      required
                    />
                  </div>
                  
                  {/* Actions */}
                  <div className="flex items-center gap-3 pt-4 border-t border-white/5 justify-end">
                    <button
                      type="button"
                      onClick={() => setIsSlideOverOpen(false)}
                      className="px-5 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-xs font-bold uppercase tracking-wider text-neutral-300 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingPerspective || !perspectiveTitle.trim() || !perspectiveContent.trim() || !perspectiveAuthor.trim()}
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-brand-pink to-brand-violet hover:brightness-110 text-xs font-bold uppercase tracking-wider text-white transition-all flex items-center gap-2 shadow-lg disabled:opacity-50 disabled:pointer-events-none"
                    >
                      {submittingPerspective ? (
                        <>
                          <span>Publishing</span>
                          <Loader2 size={12} className="animate-spin" />
                        </>
                      ) : (
                        <>
                          <span>Publish Perspective</span>
                          <Send size={12} />
                        </>
                      )}
                    </button>
                  </div>

                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
