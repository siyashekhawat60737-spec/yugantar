import React from "react";
import { twMerge } from "tailwind-merge";

interface GradientTextProps {
  children: React.ReactNode;
  className?: string;
  as?: "span" | "h1" | "h2" | "h3" | "h4" | "p";
}

export function GradientText({
  children,
  className,
  as: Component = "span",
}: GradientTextProps) {
  return (
    <Component
      className={twMerge(
        "bg-[linear-gradient(135deg,#FF2D78,#A020F0,#6B21A8,#FF5722,#FFB300)] bg-clip-text text-transparent select-none font-bold",
        className
      )}
    >
      {children}
    </Component>
  );
}
