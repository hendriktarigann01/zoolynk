/**
 * Purpose: Audio clip playback hook for animal sounds with speech fallback.
 * Caller: PlayClient
 * Dependencies: react
 * Main Exports: useAudio
 * Side Effects: creates HTMLAudioElement when playing URLs.
 */

"use client";

import { useCallback, useEffect, useRef } from "react";

export function useAudio(enabled: boolean, speakFallback: (text: string) => void) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!enabled) stop();
    return () => stop();
  }, [enabled, stop]);

  const playClip = useCallback(
    (url?: string, fallbackText?: string) => {
      if (!enabled) return;
      stop();
      if (url && typeof Audio !== "undefined") {
        const audio = new Audio(url);
        audioRef.current = audio;
        void audio.play().catch(() => {
          if (fallbackText) speakFallback(fallbackText);
        });
        return;
      }
      if (fallbackText) {
        speakFallback(fallbackText);
      }
    },
    [enabled, speakFallback, stop],
  );

  return { playClip, stop };
}
