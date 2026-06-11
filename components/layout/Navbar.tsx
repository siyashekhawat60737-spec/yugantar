"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "../ui/Button";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleMenu = () => setIsOpen(!isOpen);

  const navLinks = [
    { label: "Explore", href: "#explore" },
    { label: "Submit", href: "#submit" },
    { label: "Featured", href: "#featured" },
  ];

  return (
    <header
      className={`fixed top-4 left-1/2 -translate-x-1/2 w-[92%] max-w-7xl z-50 rounded-2xl transition-all duration-500 ${
        isScrolled
          ? "bg-[#0A0A0F]/80 backdrop-blur-lg border border-white/10 shadow-2xl shadow-black/50"
          : "bg-[#0A0A0F]/45 backdrop-blur-md border border-white/5"
      }`}
    >
      {/* Subtle bottom gradient border */}
      <div className="absolute bottom-0 left-6 right-6 h-[1.5px] bg-gradient-to-r from-transparent via-brand-pink/60 to-transparent" />

      <div className="px-6 h-16 sm:h-18 flex items-center justify-between relative">
        {/* Logo / Wordmark */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="font-playfair text-2xl font-black bg-gradient-to-r from-brand-pink via-brand-violet to-brand-orange bg-clip-text text-transparent transition-all duration-300 group-hover:brightness-110">
            Yugantar
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-xs font-semibold tracking-wider uppercase text-neutral-400 hover:text-white transition-colors duration-300 relative group"
            >
              {link.label}
              <span className="absolute bottom-[-4px] left-0 w-0 h-[2px] bg-gradient-to-r from-brand-pink to-brand-violet transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}
        </nav>

        {/* Desktop Auth Buttons */}
        <div className="hidden md:flex items-center gap-4">
          <button
            onClick={() => setIsLoggedIn(!isLoggedIn)}
            className="relative px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-full backdrop-blur-xl bg-white/5 border border-white/10 text-neutral-300 hover:text-white hover:bg-white/10 hover:border-brand-pink/30 hover:shadow-lg hover:shadow-brand-pink/10 transition-all duration-300 active:scale-95 group"
          >
            <span className="relative z-10">{isLoggedIn ? "Sign Out" : "Sign In"}</span>
            <span className="absolute inset-0 rounded-full bg-gradient-to-r from-brand-pink/10 to-brand-violet/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </button>
          <Button variant="gradient" size="sm" className="text-xs uppercase tracking-wider font-semibold">
            Get Started
          </Button>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={toggleMenu}
          className="md:hidden text-neutral-400 hover:text-white transition-colors focus:outline-none"
          aria-label="Toggle Menu"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="md:hidden border-t border-white/5 bg-[#0A0A0F]/95 backdrop-blur-xl rounded-b-2xl overflow-hidden"
          >
            <div className="px-6 py-6 flex flex-col gap-6">
              <nav className="flex flex-col gap-3">
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className="text-sm font-semibold uppercase tracking-wider text-neutral-300 hover:text-white transition-colors py-2 border-b border-white/5"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => {
                    setIsLoggedIn(!isLoggedIn);
                    setIsOpen(false);
                  }}
                  className="w-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-full backdrop-blur-xl bg-white/5 border border-white/10 text-neutral-300 hover:text-white hover:bg-white/10 hover:border-brand-pink/30 transition-all duration-300 active:scale-95"
                >
                  {isLoggedIn ? "Sign Out" : "Sign In"}
                </button>
                <Button
                  variant="gradient"
                  size="md"
                  onClick={() => setIsOpen(false)}
                  className="w-full text-xs uppercase tracking-wider"
                >
                  Get Started
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
