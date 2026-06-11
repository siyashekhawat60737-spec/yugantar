"use client";

import React, { useRef } from "react";
import { motion } from "framer-motion";
import { GlowCard } from "../ui/GlowCard";
import { ChevronLeft, ChevronRight, Eye, Heart } from "lucide-react";

interface Talk {
  id: string;
  title: string;
  category: string;
  categoryColor: string;
  description: string;
  author: string;
  designation: string;
  views: string;
  likes: string;
  avatarGradient: string;
  avatarLetter: string;
}

const FEATURED_TALKS: Talk[] = [
  {
    id: "talk-1",
    title: "Unlocking the Quantum Vedas: Algorithms of the Future",
    category: "Science",
    categoryColor: "#FF5722", // brand-orange
    description: "How Vedic mathematical frameworks are providing the foundational blueprints for optimization algorithms in next-generation quantum computing architectures.",
    author: "Dr. Ishaan Chaturvedi",
    designation: "Quantum Physicist",
    views: "142K views",
    likes: "12.4K",
    avatarGradient: "from-[#FF5722] to-[#FFB300]",
    avatarLetter: "I",
  },
  {
    id: "talk-2",
    title: "The Architecture of Prana: Designing Bio-Harmonious Megacities",
    category: "Future",
    categoryColor: "#FFB300", // brand-gold
    description: "Synthesizing ancient Vastu Shastra principles with modern biomimicry to build carbon-negative urban ecosystems that breathe like living organisms.",
    author: "Ananya Nair",
    designation: "Urban Ecologist",
    views: "98K views",
    likes: "8.1K",
    avatarGradient: "from-[#FFB300] to-[#FF2D78]",
    avatarLetter: "A",
  },
  {
    id: "talk-3",
    title: "Decolonizing AI: Culturing Algorithms with Dharmic Ethics",
    category: "Philosophy",
    categoryColor: "#FF2D78", // brand-pink
    description: "Moving beyond binary Western paradigms to build neural networks trained on multi-layered Indian logical frameworks like Syadvada and Nyaya.",
    author: "Kabir Sengupta",
    designation: "Computational Philosopher",
    views: "210K views",
    likes: "19.5K",
    avatarGradient: "from-[#FF2D78] to-[#A020F0]",
    avatarLetter: "K",
  },
  {
    id: "talk-4",
    title: "The Sound of Prana: Sonic Therapeutics in Indian Classical Ragas",
    category: "Art",
    categoryColor: "#A020F0", // brand-violet
    description: "Analyzing the physiological and brainwave synchronization effects of specific ragas on human cells using modern acoustic neuro-sensors.",
    author: "Siddharth Sen",
    designation: "Neuro-Acoustic Researcher",
    views: "85K views",
    likes: "6.7K",
    avatarGradient: "from-[#A020F0] to-[#6B21A8]",
    avatarLetter: "S",
  },
];

export function FeaturedTalks() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const { scrollLeft, clientWidth } = scrollContainerRef.current;
      const scrollTo = direction === "left" 
        ? scrollLeft - clientWidth * 0.75 
        : scrollLeft + clientWidth * 0.75;
      
      scrollContainerRef.current.scrollTo({
        left: scrollTo,
        behavior: "smooth",
      });
    }
  };

  return (
    <section id="explore" className="relative py-24 px-6 bg-[#0A0A0F] overflow-hidden">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-brand-pink block mb-2">
              Curated Content
            </span>
            <h2 className="text-3xl md:text-5xl font-black text-white inline-block relative">
              Featured Talks
              {/* Gradient Underline */}
              <span className="absolute bottom-[-10px] left-0 w-2/3 h-[3px] bg-[linear-gradient(90deg,#FF2D78,#A020F0,#FF5722)]" />
            </h2>
          </div>
          
          {/* Scroll Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => scroll("left")}
              className="p-3 rounded-full border border-white/10 bg-[#111118]/80 text-neutral-400 hover:text-white hover:border-brand-pink/50 transition-all duration-300 active:scale-95"
              aria-label="Scroll Left"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={() => scroll("right")}
              className="p-3 rounded-full border border-white/10 bg-[#111118]/80 text-neutral-400 hover:text-white hover:border-brand-pink/50 transition-all duration-300 active:scale-95"
              aria-label="Scroll Right"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Scrollable Container */}
        <div
          ref={scrollContainerRef}
          className="flex gap-6 overflow-x-auto pb-8 scrollbar-none snap-x snap-mandatory cursor-grab active:cursor-grabbing"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {FEATURED_TALKS.map((talk, index) => (
            <motion.div
              key={talk.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="snap-start shrink-0 w-[300px] sm:w-[380px] h-full"
            >
              <GlowCard className="h-full flex flex-col justify-between min-h-[400px]">
                <div>
                  {/* Category Badge */}
                  <div className="flex items-center gap-2 mb-4">
                    <span
                      className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-black"
                      style={{ backgroundColor: talk.categoryColor }}
                    >
                      {talk.category}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-xl font-bold text-white mb-3 leading-snug group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-[linear-gradient(135deg,#FF2D78,#A020F0)] transition-all duration-300">
                    {talk.title}
                  </h3>

                  {/* Description */}
                  <p className="text-sm text-neutral-400 line-clamp-4 leading-relaxed mb-6">
                    {talk.description}
                  </p>
                </div>

                {/* Footer containing author details & analytics */}
                <div className="pt-6 border-t border-white/5 flex items-center justify-between mt-auto">
                  <div className="flex items-center gap-3">
                    {/* Glowing Initial Avatar */}
                    <div className={`w-9 h-9 rounded-full bg-gradient-to-tr ${talk.avatarGradient} p-[1px] shadow-lg shadow-black/40`}>
                      <div className="w-full h-full rounded-full bg-[#111118] flex items-center justify-center">
                        <span className="text-xs font-black text-white">{talk.avatarLetter}</span>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-neutral-200">{talk.author}</h4>
                      <p className="text-[10px] text-neutral-500">{talk.designation}</p>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-3 text-neutral-500">
                    <div className="flex items-center gap-1">
                      <Eye size={12} />
                      <span className="text-[10px] font-medium">{talk.views.split(" ")[0]}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Heart size={12} className="text-brand-pink/70" />
                      <span className="text-[10px] font-medium">{talk.likes}</span>
                    </div>
                  </div>
                </div>
              </GlowCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
