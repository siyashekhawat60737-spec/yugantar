import type { Metadata } from "next";
import localFont from "next/font/local";
import { Playfair_Display, DM_Sans } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AIAssistant } from "@/components/ai/AIAssistant";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
});

export const metadata: Metadata = {
  title: "Yugantar — Ideas That Change the Yuga",
  description:
    "A TED Talks-inspired web application where visionary minds submit ideas, explore topics, and shape what they mean to the world. Anchored in Indian futurism.",
  openGraph: {
    title: "Yugantar — Ideas That Change the Yuga",
    description:
      "A TED Talks-inspired web application where visionary minds submit ideas, explore topics, and shape what they mean to the world.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} ${dmSans.variable} antialiased bg-[#0A0A0F] text-neutral-200 min-h-screen flex flex-col justify-between`}
      >
        <Navbar />
        <main className="flex-grow pt-20 relative">{children}</main>
        <Footer />
        <AIAssistant />
      </body>
    </html>
  );
}
