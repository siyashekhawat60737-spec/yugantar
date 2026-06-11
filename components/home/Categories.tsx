"use client";

import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";

interface CategoryItem {
  name: string;
  slug: string;
  description: string;
  emoji: string;
  color: string;
}

const CATEGORIES: CategoryItem[] = [
  {
    name: "Philosophy",
    slug: "philosophy",
    description: "Decolonizing consciousness, ancient epistemologies, and ethics.",
    emoji: "🧘",
    color: "#A020F0", // brand-violet
  },
  {
    name: "Science",
    slug: "science",
    description: "Vedic algorithms, quantum physics, and cognitive sciences.",
    emoji: "⚛️",
    color: "#FF5722", // brand-orange
  },
  {
    name: "Society",
    slug: "society",
    description: "Reimagining community, traditional governance, and civilization.",
    emoji: "🏛️",
    color: "#FFB300", // brand-gold
  },
  {
    name: "Technology",
    slug: "technology",
    description: "AI ethics, blockchain systems, and decentralized architectures.",
    emoji: "🤖",
    color: "#FF2D78", // brand-pink
  },
  {
    name: "Art",
    slug: "art",
    description: "Sonic therapeutics, sacred geometry, and digital mandalas.",
    emoji: "🎨",
    color: "#A020F0", // brand-violet
  },
  {
    name: "Economics",
    slug: "economics",
    description: "Dharmic finance, sustainable barter economies, and growth.",
    emoji: "🪙",
    color: "#FFB300", // brand-gold
  },
  {
    name: "Nature",
    slug: "nature",
    description: "Prakriti wisdom, bio-architecture, and organic systems.",
    emoji: "🌿",
    color: "#FF5722", // brand-orange
  },
  {
    name: "Future",
    slug: "future",
    description: "Transhumanism, inter-planetary journeys, and the next Yuga.",
    emoji: "🚀",
    color: "#FF2D78", // brand-pink
  },
];

export function Categories() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 25 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" as const },
    },
  };

  return (
    <section id="explore" className="relative py-24 px-6 bg-[#0A0A0F]/50">
      <div className="max-w-7xl mx-auto">
        {/* Section Title */}
        <div className="mb-16 text-center">
          <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-brand-orange block mb-2">
            Diverse Realms
          </span>
          <h2 className="text-3xl md:text-5xl font-black text-white font-playfair inline-block relative pb-4">
            Explore Categories
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-24 h-[3px] bg-gradient-to-r from-brand-orange to-brand-gold" />
          </h2>
          <p className="text-sm font-dmsans text-neutral-400 mt-4 max-w-xl mx-auto">
            Delve into key domains of Indian futurism, linking timeless heritage with bleeding-edge technology.
          </p>
        </div>

        {/* Categories Grid (4x2 layout on desktop) */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {CATEGORIES.map((cat) => (
            <motion.div key={cat.slug} variants={itemVariants} className="h-full">
              <Link
                href={`/explore?category=${cat.name.toLowerCase()}`}
                className="group relative block rounded-2xl p-[1px] bg-white/5 overflow-hidden transition-all duration-500 hover:scale-[1.03] h-full"
              >
                {/* Glow layer behind card border */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10"
                  style={{
                    background: `linear-gradient(135deg, ${cat.color}, #6B21A8, #FF2D78)`,
                  }}
                />

                {/* Interior Card Content */}
                <div className="relative p-8 bg-[#111118]/90 rounded-2xl h-full flex flex-col justify-between z-10 min-h-[220px]">
                  <div>
                    {/* Large Emoji */}
                    <div className="text-4xl sm:text-5xl mb-6 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6 inline-block">
                      {cat.emoji}
                    </div>

                    {/* Category Title in Playfair Display */}
                    <h3 className="text-xl font-bold font-playfair text-white mb-2 group-hover:text-neutral-100 transition-colors">
                      {cat.name}
                    </h3>

                    {/* Description */}
                    <p className="text-xs text-neutral-400 leading-relaxed font-dmsans">
                      {cat.description}
                    </p>
                  </div>

                  {/* Explore Link Indicator */}
                  <span
                    className="text-[10px] font-bold uppercase tracking-widest mt-6 inline-flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-300"
                    style={{ color: cat.color }}
                  >
                    View Topics &rarr;
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
