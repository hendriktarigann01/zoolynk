/**
 * Purpose: Root layout — Indonesian locale, viewport for phones, page chrome.
 * Caller: Next.js App Router.
 * Dependencies: next/font, ./globals.css
 * Main Exports: metadata, viewport, RootLayout.
 * Side Effects: loads Google fonts at build.
 */

import type { Metadata, Viewport } from "next";
import { Fredoka, Geist } from "next/font/google";
import { PwaRegistrar } from "@/components/ui/PwaRegistrar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const fredokaDisplay = Fredoka({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["700"],
});

export const metadata: Metadata = {
  title: "Zoolynk",
  description: "Jelajahi hewan, amati, dan kumpulkan kartunya.",
  appleWebApp: {
    capable: true,
    title: "Zoolynk",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#0d3b4a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${fredokaDisplay.variable} h-full antialiased`}
    >
      <body className="h-full">
        <PwaRegistrar />
        {children}
      </body>
    </html>
  );
}
