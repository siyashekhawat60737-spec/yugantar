"use client";

import React from "react";

export function FloatingSphere() {
  return (
    <div className="relative flex items-center justify-center" aria-hidden="true">
      {/* Main glassmorphic container */}
      <div className="relative w-[180px] h-[180px] sm:w-[220px] sm:h-[220px] md:w-[260px] md:h-[260px] animate-float-sphere">
        {/* Outer glow aura */}
        <div className="absolute inset-[-20px] rounded-full bg-gradient-to-br from-brand-pink/10 via-brand-violet/10 to-brand-orange/5 blur-[40px] animate-sphere-glow-pulse" />

        {/* Glassmorphic sphere body */}
        <div className="relative w-full h-full rounded-full backdrop-blur-xl bg-white/[0.04] border border-white/[0.12] shadow-2xl shadow-black/50 overflow-hidden">
          {/* Inner gradient sphere surface */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-brand-pink/15 via-brand-violet/20 to-transparent" />

          {/* 3D light highlight (top-left) */}
          <div className="absolute top-[8%] left-[12%] w-[40%] h-[40%] rounded-full bg-gradient-to-br from-white/15 via-white/5 to-transparent blur-sm" />

          {/* 3D secondary highlight (bottom-right rim) */}
          <div className="absolute bottom-[10%] right-[15%] w-[25%] h-[25%] rounded-full bg-gradient-to-tl from-brand-violet/10 to-transparent blur-sm" />

          {/* Orbital ring 1 (equatorial) */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[130%] h-[130%] animate-ring-rotate">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[60%] h-[1.5px] bg-gradient-to-r from-transparent via-brand-pink/50 to-transparent rounded-full" />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[40%] h-[1px] bg-gradient-to-r from-transparent via-brand-violet/30 to-transparent rounded-full" />
          </div>

          {/* Orbital ring 2 (angled) */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] animate-ring-rotate-reverse">
            <div className="absolute top-[15%] left-[5%] w-[50%] h-[1.5px] bg-gradient-to-r from-transparent via-brand-orange/40 to-transparent rounded-full rotate-[30deg] origin-left" />
            <div className="absolute bottom-[20%] right-[10%] w-[35%] h-[1px] bg-gradient-to-l from-transparent via-brand-gold/25 to-transparent rounded-full -rotate-[20deg] origin-right" />
          </div>

          {/* Inner core glow */}
          <div className="absolute inset-[25%] rounded-full bg-gradient-to-br from-brand-pink/10 via-brand-violet/15 to-brand-orange/5 animate-core-pulse" />

          {/* Center bright core */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[30%] h-[30%] rounded-full bg-gradient-to-br from-white/10 to-brand-violet/10 blur-[2px]" />
        </div>

        {/* Bottom reflection/glow on the "floor" */}
        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-[70%] h-[6px] rounded-full bg-gradient-to-r from-transparent via-brand-violet/20 to-transparent blur-[4px]" />
      </div>
    </div>
  );
}
