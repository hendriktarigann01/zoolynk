/**
 * Purpose: Narration via browser speech synthesis, Indonesian voice.
 * Caller: pages, panels.
 * Dependencies: react
 * Main Exports: useSpeech
 * Side Effects: speaks audio, cancels previous utterance.
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useSpeech() {
  const [enabled, setEnabled] = useState(true);
  const enabledRef = useRef(true);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  const speak = useCallback((text: string) => {
    if (!enabledRef.current) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "id-ID";
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  }, []);

  const toggle = useCallback(() => setEnabled((value) => !value), []);

  return { speak, enabled, toggle };
}
