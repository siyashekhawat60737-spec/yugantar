"use client";

import React, { useState, useRef, useEffect } from "react";
import { Bot, X, Send, Sparkles } from "lucide-react";

interface Message {
  id: string;
  role: "assistant" | "user";
  content: string;
  timestamp: Date;
}

const WELCOME_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "Hello! Welcome to Yugantar Labs. Ask me anything about Anti-Gravity or Physics!",
  timestamp: new Date(),
};

export function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen) {
      const focusTimeout = setTimeout(() => inputRef.current?.focus(), 300);
      return () => clearTimeout(focusTimeout);
    }
  }, [isOpen]);

  // Cleanup typing timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  const handleSend = () => {
    const trimmed = inputValue.trim();
    if (!trimmed || isTyping) return;

    // Add user message
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);

    // Simulate AI response
    typingTimeoutRef.current = setTimeout(() => {
      const aiResponse = generateAiReply(trimmed);
      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        content: aiResponse,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1200 + Math.random() * 800);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end gap-3">
      {/* Chat Window */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Yugantar AI Assistant"
          className="w-[360px] sm:w-[400px] max-w-[calc(100vw-2rem)] h-[520px] max-h-[80vh] rounded-2xl overflow-hidden backdrop-blur-xl bg-[#0A0A0F]/85 border border-white/10 shadow-2xl shadow-black/50 flex flex-col animate-chat-slide-up"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 bg-gradient-to-r from-brand-pink/5 via-brand-violet/5 to-transparent shrink-0">
            <div className="flex items-center gap-3">
              <div className="relative w-9 h-9 rounded-full bg-gradient-to-br from-brand-pink to-brand-violet flex items-center justify-center shadow-lg shadow-brand-pink/20">
                <Bot size={18} className="text-white" />
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-[#0A0A0F] animate-pulse" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white/90 tracking-tight">
                  Yugantar AI Assistant
                </h3>
                <p className="text-[10px] text-green-400/80 font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
                  Online
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-500 hover:text-white hover:bg-white/10 transition-all duration-200"
              aria-label="Close chat"
            >
              <X size={16} />
            </button>
          </div>

          {/* Chat Messages */}
          <div
            className="flex-grow overflow-y-auto px-4 py-4 space-y-3 scroll-smooth custom-scrollbar"
            role="log"
            aria-live="polite"
            aria-label="Chat messages"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-message-in`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-gradient-to-r from-brand-pink to-brand-violet text-white shadow-lg shadow-brand-pink/15"
                      : "bg-white/5 border border-white/5 text-neutral-200 backdrop-blur-sm"
                  }`}
                >
                  {msg.role === "assistant" && (
                    <div className="flex items-center gap-1.5 mb-1">
                      <Bot size={12} className="text-brand-pink" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-brand-pink/70">
                        Yugantar AI
                      </span>
                    </div>
                  )}
                  <p className="font-dmsans">{msg.content}</p>
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {isTyping && (
              <div className="flex justify-start animate-message-in">
                <div className="bg-white/5 border border-white/5 rounded-2xl px-4 py-3 backdrop-blur-sm">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-brand-pink/60 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 rounded-full bg-brand-violet/60 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 rounded-full bg-brand-orange/60 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="shrink-0 px-4 py-3 border-t border-white/5 bg-black/20">
            <div className="flex items-center gap-2 bg-white/5 rounded-full border border-white/10 px-4 py-2 transition-all duration-200 focus-within:border-brand-pink/40 focus-within:bg-white/10">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about anti-gravity, physics..."
                className="flex-grow bg-transparent text-sm text-white placeholder-neutral-500 focus:outline-none font-dmsans"
                disabled={isTyping}
              />
              <button
                onClick={handleSend}
                disabled={!inputValue.trim() || isTyping}
                className="w-8 h-8 rounded-full bg-gradient-to-r from-brand-pink to-brand-violet flex items-center justify-center text-white shadow-lg shadow-brand-pink/15 hover:brightness-110 transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
                aria-label="Send message"
              >
                <Send size={14} />
              </button>
            </div>
            <p className="text-[9px] text-neutral-600 mt-1.5 text-center font-medium tracking-wide">
              Powered by Yugantar Labs · Responses are simulated
            </p>
          </div>
        </div>
      )}

      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-14 h-14 rounded-full bg-gradient-to-br from-brand-pink via-brand-violet to-brand-orange flex items-center justify-center shadow-2xl shadow-brand-pink/25 hover:scale-105 active:scale-95 transition-all duration-300 group animate-chat-button-glow"
        aria-label={isOpen ? "Close AI Assistant" : "Open AI Assistant"}
      >
        {/* Outer glow ring */}
        <div className="absolute inset-[-4px] rounded-full bg-gradient-to-br from-brand-pink/30 via-brand-violet/30 to-brand-orange/30 blur-md animate-chat-button-glow-ring" />
        
        {isOpen ? (
          <X size={22} className="text-white relative z-10" />
        ) : (
          <>
            <Bot size={22} className="text-white relative z-10" />
            {/* Small sparkle icon */}
            <Sparkles
              size={10}
              className="absolute -top-0.5 -right-0.5 text-brand-gold z-10 animate-pulse"
            />
          </>
        )}

        {/* Hover tooltip */}
        <span className="absolute right-16 top-1/2 -translate-y-1/2 whitespace-nowrap px-3 py-1.5 rounded-lg bg-[#0A0A0F]/90 backdrop-blur-md border border-white/10 text-xs font-medium text-neutral-300 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none shadow-lg">
          {isOpen ? "Close" : "AI Assistant"}
        </span>
      </button>
    </div>
  );
}

/**
 * Simple mock AI reply generator based on keywords.
 */
function generateAiReply(userInput: string): string {
  const input = userInput.toLowerCase();

  if (input.includes("gravity") || input.includes("gravitational") || input.includes("graviton")) {
    return "Fascinating question about gravity! Current theories suggest gravitons are hypothetical quantum particles that mediate the force of gravity. At Yugantar Labs, we're exploring how modified gravitational fields could be generated through resonant electromagnetic cavities — a concept that bridges General Relativity and quantum field theory.";
  }

  if (input.includes("anti-gravity") || input.includes("antigravity") || input.includes("levitate")) {
    return "Anti-gravity research at Yugantar Labs focuses on three promising avenues: (1) Electromagnetic field interactions that create localized spacetime curvature, (2) Acoustic levitation at extreme amplitudes that approach gravitational nullification, and (3) Exotic matter configurations with negative energy density. Our latest prototype uses phased EM arrays to reduce effective weight by 23% in controlled lab conditions.";
  }

  if (input.includes("quantum") || input.includes("entanglement") || input.includes("superposition")) {
    return "Quantum mechanics forms the foundation of many breakthrough technologies we're developing. At the intersection of quantum field theory and gravity, we're investigating how spacetime entanglement might explain the emergence of classical gravity from quantum information — an idea that could unlock new approaches to gravitational manipulation.";
  }

  if (input.includes("energy") || input.includes("power") || input.includes("fuel")) {
    return "Energy is the currency of all physical systems. Our zero-point energy research explores the Casimir effect and vacuum fluctuations as potential boundless energy sources. By engineering resonant cavities at the nanoscale, we've observed anomalous energy gradients that suggest practical vacuum energy harvesting may be achievable within this decade.";
  }

  if (input.includes("hello") || input.includes("hi ") || input.includes("hey") || input === "hi") {
    return "Greetings, explorer! I'm here to discuss the frontiers of physics, anti-gravity, quantum mechanics, and the work we do at Yugantar Labs. What would you like to know about?";
  }

  if (input.includes("who") || input.includes("what is yugantar") || input.includes("yugantar labs")) {
    return "Yugantar Labs is a cutting-edge research collective exploring the boundaries of physics, consciousness, and technology. Our name comes from the Sanskrit word 'Yugantar' (युगान्तर) — meaning the transition between epochs. We specialize in anti-gravity research, quantum field manipulation, and technologies that bridge ancient wisdom with modern science.";
  }

  // Default responses for other questions
  const defaultResponses = [
    "That's an intriguing area of inquiry! At Yugantar Labs, we approach such questions through the lens of unified field theory — where all phenomena are expressions of fundamental spacetime geometry. Would you like me to elaborate on the specific physics principles involved?",
    "Excellent question! This connects to our core research into modified gravity theories. Our team has developed several mathematical frameworks that suggest new ways to interact with gravitational fields. I'd recommend starting with our papers on EM-driven spacetime metrics.",
    "The Yugantar perspective on this draws from both cutting-edge physics and ancient philosophical traditions. The key insight is that what we call 'gravity' may be an emergent phenomenon from deeper quantum information structures. Would you like a deeper dive?",
    "I've discussed this with our lead researchers! The current experimental data suggests we're on the verge of breakthrough. Our lab in the Himalayas has been running continuous experiments on high-altitude gravitational anomalies. The results are promising but require further peer validation.",
  ];

  return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
}
