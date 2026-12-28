/**
 * Purpose: Next.js Web App Manifest for PWA installation on mobile & tablet.
 * Caller: Next.js App Router (/manifest.webmanifest)
 * Dependencies: next
 * Main Exports: manifest
 * Side Effects: none.
 */

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Zoolynk — Jelajah Satwa 3D",
    short_name: "Zoolynk",
    description: "Jelajahi hewan di Terumbu Karang, Hutan Tropis, dan Sungai & Rawa dalam dunia 3D.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4fbf8",
    theme_color: "#0d3b4a",
    lang: "id",
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
