import React from "react";
import { twMerge } from "tailwind-merge";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "gradient" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={twMerge(
        "relative inline-flex items-center justify-center font-medium rounded-full transition-all duration-300 focus:outline-none disabled:opacity-50 disabled:pointer-events-none active:scale-[0.97] select-none",
        // Size styles
        size === "sm" && "px-4 py-1.5 text-xs",
        size === "md" && "px-6 py-2.5 text-sm",
        size === "lg" && "px-8 py-3.5 text-base",
        // Variant styles
        variant === "primary" && "bg-surface hover:bg-[#252533] text-white border border-neutral-800",
        variant === "secondary" && "bg-bg-card hover:bg-surface text-neutral-200 hover:text-white border border-white/10 backdrop-blur-md",
        variant === "ghost" && "bg-transparent hover:bg-white/5 text-neutral-400 hover:text-white",
        variant === "gradient" && "bg-[linear-gradient(135deg,#FF2D78,#A020F0,#6B21A8,#FF5722,#FFB300)] text-white shadow-lg hover:shadow-brand-pink/20 hover:brightness-110",
        variant === "outline" && "border-brand-glow text-white",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
