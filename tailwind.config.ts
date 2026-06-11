import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        "brand-pink": "#FF2D78",
        "brand-violet": "#A020F0",
        "brand-purple": "#6B21A8",
        "brand-orange": "#FF5722",
        "brand-gold": "#FFB300",
        "bg-dark": "#0A0A0F",
        "bg-card": "#111118",
        surface: "#1A1A24",
      },
      fontFamily: {
        playfair: ["var(--font-playfair)", "serif"],
        dmsans: ["var(--font-dm-sans)", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
