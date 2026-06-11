"use client";

import React from "react";

interface Star {
  id: number;
  size: "sm" | "md" | "lg";
  top: string;
  left: string;
  duration: string;
  delay: string;
  color?: "white" | "neon-pink" | "neon-violet" | "neon-gold";
}

const STARS: Star[] = [
  // Small white stars
  ...Array.from({ length: 35 }, (_, i) => ({
    id: i,
    size: "sm" as const,
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    duration: `${2 + Math.random() * 4}s`,
    delay: `${Math.random() * 5}s`,
  })),
  // Medium white stars
  ...Array.from({ length: 15 }, (_, i) => ({
    id: 100 + i,
    size: "md" as const,
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    duration: `${3 + Math.random() * 3}s`,
    delay: `${Math.random() * 6}s`,
  })),
  // Large colored neon stars
  { id: 200, size: "lg" as const, top: "15%", left: "8%", duration: "3.5s", delay: "0.5s", color: "neon-pink" },
  { id: 201, size: "lg" as const, top: "75%", left: "88%", duration: "4s", delay: "1.2s", color: "neon-violet" },
  { id: 202, size: "lg" as const, top: "30%", left: "92%", duration: "3s", delay: "2s", color: "neon-gold" },
  { id: 203, size: "lg" as const, top: "60%", left: "5%", duration: "4.5s", delay: "0.8s", color: "neon-pink" },
  { id: 204, size: "lg" as const, top: "45%", left: "50%", duration: "3.8s", delay: "3s", color: "neon-violet" },
  // More medium neon-tinted stars
  { id: 300, size: "md" as const, top: "8%", left: "40%", duration: "4s", delay: "1s", color: "neon-pink" },
  { id: 301, size: "md" as const, top: "55%", left: "20%", duration: "3.2s", delay: "2.5s", color: "neon-violet" },
  { id: 302, size: "md" as const, top: "22%", left: "70%", duration: "5s", delay: "0.3s", color: "neon-gold" },
  { id: 303, size: "md" as const, top: "85%", left: "35%", duration: "3.6s", delay: "1.8s", color: "neon-pink" },
  { id: 304, size: "md" as const, top: "40%", left: "60%", duration: "4.2s", delay: "3.5s", color: "neon-violet" },
];

// Shooting stars
const SHOOTING_STARS = [
  { id: 1, top: "10%", left: "75%", delay: "0s" },
  { id: 2, top: "30%", left: "85%", delay: "8s" },
  { id: 3, top: "20%", left: "60%", delay: "16s" },
];

export function StarField() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {/* Static background star dots (distant stars) */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(1px 1px at 10% 20%, rgba(255,255,255,0.6), transparent), " +
            "radial-gradient(1px 1px at 25% 55%, rgba(255,255,255,0.4), transparent), " +
            "radial-gradient(1.5px 1.5px at 40% 10%, rgba(255,255,255,0.5), transparent), " +
            "radial-gradient(1px 1px at 55% 75%, rgba(255,255,255,0.3), transparent), " +
            "radial-gradient(1px 1px at 70% 35%, rgba(255,255,255,0.5), transparent), " +
            "radial-gradient(1.5px 1.5px at 85% 60%, rgba(255,255,255,0.4), transparent), " +
            "radial-gradient(1px 1px at 15% 85%, rgba(255,255,255,0.3), transparent), " +
            "radial-gradient(1px 1px at 90% 15%, rgba(255,255,255,0.5), transparent), " +
            "radial-gradient(1.5px 1.5px at 50% 45%, rgba(255,255,255,0.4), transparent), " +
            "radial-gradient(1px 1px at 35% 90%, rgba(255,255,255,0.3), transparent), " +
            "radial-gradient(1px 1px at 65% 5%, rgba(255,255,255,0.4), transparent), " +
            "radial-gradient(1.5px 1.5px at 5% 50%, rgba(255,255,255,0.5), transparent), " +
            "radial-gradient(1px 1px at 95% 40%, rgba(255,255,255,0.3), transparent), " +
            "radial-gradient(1px 1px at 45% 30%, rgba(255,255,255,0.4), transparent), " +
            "radial-gradient(1.5px 1.5px at 75% 80%, rgba(255,255,255,0.3), transparent)",
        }}
      />

      {/* Twinkling stars */}
      {STARS.map((star) => (
        <div
          key={star.id}
          className={`star star-${star.size} ${star.color ? `star-${star.color}` : ""}`}
          style={{
            top: star.top,
            left: star.left,
            "--duration": star.duration,
            "--delay": star.delay,
          } as React.CSSProperties}
        />
      ))}

      {/* Shooting stars */}
      {SHOOTING_STARS.map((s) => (
        <div
          key={s.id}
          className="absolute animate-shoot-star"
          style={{
            top: s.top,
            left: s.left,
            "--shoot-delay": s.delay,
          } as React.CSSProperties}
        >
          <div
            className="w-[1.5px] h-[1.5px] rounded-full bg-white shadow-[0_0_4px_2px_rgba(255,255,255,0.6)]"
          />
          <div
            className="absolute top-0 left-0 w-[80px] h-[1px] origin-left -translate-y-1/2 bg-gradient-to-r from-white/60 via-brand-pink/40 to-transparent -rotate-[25deg]"
          />
        </div>
      ))}

      {/* Nebula-like subtle color clouds */}
      <div className="absolute top-[20%] left-[60%] w-[250px] h-[250px] rounded-full bg-brand-pink/3 blur-[100px] animate-sphere-glow-pulse" style={{ animationDelay: "1s" }} />
      <div className="absolute bottom-[30%] right-[70%] w-[200px] h-[200px] rounded-full bg-brand-violet/3 blur-[80px] animate-sphere-glow-pulse" style={{ animationDelay: "2.5s" }} />
    </div>
  );
}
