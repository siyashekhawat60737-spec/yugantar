"use client";

import React from "react";
import { motion } from "framer-motion";
import { Button } from "../ui/Button";
import { StarField } from "./StarField";
import { FloatingSphere } from "./FloatingSphere";

export function Hero() {
  // Animation configurations
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const },
    },
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden py-24 px-6 mesh-gradient-bg">
      {/* Star field background layer */}
      <StarField />

      {/* Subtle vignette/fade out gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F] via-transparent to-[#0A0A0F] pointer-events-none z-[1]" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0F] via-transparent to-[#0A0A0F] pointer-events-none z-[1]" />

      {/* Floating Decorative Orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {/* Orb 1: Violet */}
        <div className="absolute top-[20%] left-[15%] w-[300px] h-[300px] rounded-full bg-brand-violet/20 blur-[100px] orb-float-1" />
        
        {/* Orb 2: Pink/Magenta */}
        <div className="absolute bottom-[20%] right-[15%] w-[350px] h-[350px] rounded-full bg-brand-pink/15 blur-[120px] orb-float-2" />
        
        {/* Orb 3: Orange */}
        <div className="absolute top-[40%] right-[25%] w-[280px] h-[280px] rounded-full bg-brand-orange/12 blur-[100px] orb-float-3" />
      </div>

      {/* Hero Content Container */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-5xl mx-auto text-center relative z-10 flex flex-col items-center gap-8"
      >
        {/* Tagline */}
        <motion.div
          variants={itemVariants}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md"
        >
          <span className="w-2 h-2 rounded-full bg-brand-pink animate-pulse" />
          <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-neutral-400">
            Shaping the Future of Knowledge
          </span>
        </motion.div>

        {/* Floating 3D Sphere Artifact */}
        <motion.div variants={itemVariants}>
          <FloatingSphere />
        </motion.div>

        {/* Display Heading */}
        <motion.h1
          variants={itemVariants}
          className="font-playfair text-5xl sm:text-7xl md:text-8xl font-black tracking-tight leading-[1.1] text-transparent bg-clip-text bg-gradient-to-r from-brand-pink via-brand-violet to-brand-orange"
        >
          Ideas That <br className="hidden sm:inline" />
          Define An Era
        </motion.h1>

        {/* Subheading in DM Sans */}
        <motion.p
          variants={itemVariants}
          className="font-dmsans text-base sm:text-lg md:text-xl text-neutral-400 max-w-3xl leading-relaxed mx-auto font-medium"
        >
          A decentralized platform for visionary minds to share revolutionary concepts, explore their civic resonance, and inspire the current yuga.
        </motion.p>

        {/* Hero Image */}
        <motion.div
          variants={itemVariants}
          className="relative w-full max-w-3xl mx-auto mt-4"
        >
          <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-black/40 group">
            {/* Glass overlay */}
            <div className="absolute inset-0 bg-gradient-to-tr from-brand-pink/5 via-brand-violet/5 to-brand-orange/5 z-10 mix-blend-overlay" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0A0A0F]/60 z-10" />
            {/* Neon border glow on hover */}
            <div className="absolute -inset-[1px] rounded-2xl bg-gradient-to-r from-brand-pink/40 via-brand-violet/40 to-brand-orange/40 opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 -z-10" />
            <img
              src="/images/yugantar.png"
              alt="Yugantar Ideas Innovation Impact stage and audience"
              className="w-full h-auto object-cover aspect-[2/1] transition-transform duration-700 group-hover:scale-[1.02]"
              loading="lazy"
            />
          </div>
          {/* Decorative glow underneath */}
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-3/4 h-8 bg-brand-violet/10 blur-2xl rounded-full pointer-events-none" />
        </motion.div>

        {/* CTA Buttons */}
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-5 pt-4 w-full">
          {/* Explore Ideas Button */}
          <Button
            variant="gradient"
            size="lg"
            className="w-full sm:w-auto px-8 py-4 text-xs uppercase tracking-wider font-semibold shadow-lg shadow-brand-pink/20 hover:scale-[1.03] transition-all duration-300"
            onClick={() => {
              const element = document.getElementById("explore");
              if (element) {
                element.scrollIntoView({ behavior: "smooth" });
              }
            }}
          >
            Explore Ideas
          </Button>

          {/* Submit a Topic (Gradient Border only) */}
          <button
            className="w-full sm:w-auto relative p-[1.5px] rounded-full bg-gradient-to-r from-brand-pink to-brand-violet group overflow-hidden hover:scale-[1.03] transition-all duration-300 active:scale-95"
            onClick={() => {
              const element = document.getElementById("submit");
              if (element) {
                element.scrollIntoView({ behavior: "smooth" });
              }
            }}
          >
            <div className="px-8 py-3.5 rounded-full bg-[#0A0A0F] text-xs font-semibold uppercase tracking-wider text-neutral-200 transition-colors duration-300 group-hover:bg-[#0A0A0F]/80">
              Submit a Topic
            </div>
          </button>
        </motion.div>
      </motion.div>

      {/* Decorative vertical center divider line at the bottom */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[1px] h-20 bg-gradient-to-t from-brand-violet/40 to-transparent" />
    </section>
  );
}
