import { Hero } from "@/components/home/Hero";
import { FeaturedTopicsStrip } from "@/components/home/FeaturedTopicsStrip";
import { Categories } from "@/components/home/Categories";
import { RecentSubmissions } from "@/components/home/RecentSubmissions";
import { GlowCard } from "@/components/ui/GlowCard";
import { Button } from "@/components/ui/Button";
import { Lightbulb, Sparkles, Send } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col w-full bg-[#0A0A0F]">
      {/* Hero Section */}
      <Hero />

      {/* Featured Topics Strip (Infinite Marquee) */}
      <FeaturedTopicsStrip />

      {/* Categories Grid (4x2 layout) */}
      <Categories />

      {/* Recent Submissions Masonry Grid */}
      <RecentSubmissions />

      {/* Interactive Idea Submission Section */}
      <section id="submit" className="relative py-28 px-6 bg-[#0A0A0F] overflow-hidden">
        {/* Background glow effects */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[320px] bg-brand-pink/5 blur-[120px] pointer-events-none rounded-full" />
        
        <div className="max-w-4xl mx-auto relative z-10">
          <GlowCard className="border border-white/5 bg-[#111118]/80 backdrop-blur-xl p-8 sm:p-12 text-center rounded-3xl flex flex-col items-center gap-6 shadow-2xl">
            {/* Header Icon */}
            <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-brand-pink to-brand-violet p-[1px] flex items-center justify-center animate-bounce shadow-lg shadow-brand-pink/10">
              <div className="w-full h-full rounded-full bg-[#111118] flex items-center justify-center text-white">
                <Lightbulb size={24} className="text-brand-pink" />
              </div>
            </div>

            {/* Typography */}
            <h2 className="text-2xl sm:text-4xl font-black font-playfair text-white tracking-tight leading-tight">
              Have an Idea That Can Shift the Paradigm?
            </h2>
            <p className="text-sm sm:text-base font-dmsans text-neutral-400 max-w-2xl leading-relaxed">
              Your topic could be the catalyst for the next Yuga. Submit your concept summary, explore its meaning, and inspire a global community of innovators and philosophers.
            </p>

            {/* Quick Interactive Mock Input Form */}
            <div className="w-full max-w-lg mt-4 flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="Enter your revolutionary topic idea..."
                className="flex-grow px-5 py-3.5 bg-neutral-900/60 border border-white/10 rounded-full text-sm font-dmsans text-white placeholder-neutral-500 focus:outline-none focus:border-brand-pink/50 transition-colors"
              />
              <Button
                variant="gradient"
                size="md"
                className="flex items-center justify-center gap-2 py-3.5 sm:py-2.5 shadow-lg shadow-brand-pink/20 hover:brightness-105"
              >
                <span className="font-dmsans font-bold tracking-wider uppercase text-xs">Submit Idea</span>
                <Send size={14} />
              </Button>
            </div>

            {/* Trust Badges / Stats */}
            <div className="flex flex-wrap items-center justify-center gap-6 mt-8 text-[10px] font-bold tracking-wider text-neutral-500 uppercase font-dmsans">
              <span className="flex items-center gap-1.5">
                <Sparkles size={12} className="text-brand-gold animate-pulse" /> Peer Reviewed Selection
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-white/10" />
              <span>Dharmic Alignment Check</span>
              <span className="w-1.5 h-1.5 rounded-full bg-white/10" />
              <span>Decentralized Distribution</span>
            </div>
          </GlowCard>
        </div>
      </section>
    </div>
  );
}
