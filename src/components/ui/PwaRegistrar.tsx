/**
 * Purpose: Registers the Zoolynk PWA service worker in production builds for offline asset caching.
 * Caller: RootLayout
 * Dependencies: react
 * Main Exports: PwaRegistrar
 * Side Effects: registers /sw.js via navigator.serviceWorker.
 */

"use client";

import { useEffect } from "react";

export function PwaRegistrar() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, []);

  return null;
}
