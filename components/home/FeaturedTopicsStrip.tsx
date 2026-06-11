"use client";

import React from "react";

const FEATURED_TOPICS = [
  "Quantum Consciousness",
  "Vedic Algorithmic Systems",
  "Dharmic Decentralization",
  "Bio-Harmonious Mandalas",
  "Acoustic Neuro-Sensing",
  "Prakriti Urbanscapes",
  "Transhumanist Yugas",
  "Sacred Geometry AI",
  "Sanskrit Machine Translation",
  "Solar-Powered Ashrams",
  "Ayurvedic Nanotech",
  "Dharmic Economics",
];

export function FeaturedTopicsStrip() {
  // Duplicate the topics array to ensure a seamless looping effect
  const doubleTopics = [...FEATURED_TOPICS, ...FEATURED_TOPICS];

  return (
    <section id="featured" className="relative w-full bg-[#0A0A0F] border-y border-white/5 py-6 overflow-hidden">
      {/* Decorative side fades to hide edges */}
      <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#0A0A0F] to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#0A0A0F] to-transparent z-10 pointer-events-none" />
      
      <div className="flex w-full overflow-hidden">
        <div className="animate-marquee flex gap-4 pr-4">
          {doubleTopics.map((topic, index) => (
            <div
              key={`${topic}-${index}`}
              className="inline-flex p-[1.5px] rounded-full bg-gradient-to-r from-brand-pink via-brand-violet to-brand-orange shadow-lg shadow-brand-purple/5 hover:scale-105 transition-transform duration-300"
            >
              <div className="px-5 py-2 bg-[#0C0C12] text-[11px] font-bold tracking-wider uppercase text-neutral-300 rounded-full flex items-center gap-2 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-pink animate-pulse" />
                {topic}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
