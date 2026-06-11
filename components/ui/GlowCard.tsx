import React from "react";
import { twMerge } from "tailwind-merge";

interface GlowCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export function GlowCard({
  children,
  className,
  onClick,
  ...props
}: GlowCardProps) {
  return (
    <div
      onClick={onClick}
      className={twMerge(
        "relative rounded-2xl bg-[#111118]/60 backdrop-blur-md border border-white/5 transition-all duration-500 hover:border-brand-glow hover:scale-[1.02] hover:shadow-2xl overflow-hidden group",
        onClick && "cursor-pointer active:scale-[0.98]",
        className
      )}
      {...props}
    >
      {/* Subtle top-left glare overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent opacity-100 group-hover:opacity-50 transition-opacity duration-500 pointer-events-none" />
      <div className="relative z-10 p-6 h-full flex flex-col">
        {children}
      </div>
    </div>
  );
}
