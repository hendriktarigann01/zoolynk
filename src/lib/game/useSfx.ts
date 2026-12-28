/**
 * Purpose: Zero-asset Web Audio API underwater sound effects (PRD §5, §13).
 * Caller: PlayClient
 * Dependencies: react
 * Main Exports: useSfx
 * Side Effects: lazily allocates Web Audio AudioContext on user gesture.
 */

"use client";

import { useCallback, useRef } from "react";
import { synthesizeAnimalCall } from "./animal-sfx";

export function useSfx(enabled: boolean, volume = 1) {
  const ctxRef = useRef<AudioContext | null>(null);
  const clampedVol = Math.max(0, Math.min(1, volume));

  const getContext = useCallback((): AudioContext | null => {
    if (!enabled || clampedVol <= 0.01 || typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === "suspended") {
      void ctxRef.current.resume().catch(() => undefined);
    }
    return ctxRef.current;
  }, [enabled, clampedVol]);

  const playTone = useCallback(
    (startHz: number, endHz: number, durationSec: number, gainPeak = 0.08, delaySec = 0) => {
      const ctx = getContext();
      if (!ctx) return;
      const scaledPeak = Math.max(0.002, gainPeak * clampedVol);
      const now = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(startHz, now);
      osc.frequency.exponentialRampToValueAtTime(endHz, now + durationSec);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(scaledPeak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    },
    [getContext, clampedVol],
  );

  const playBubble = useCallback(() => playTone(280, 520, 0.09, 0.06), [playTone]);
  const playSonar = useCallback(() => playTone(660, 620, 0.22, 0.07), [playTone]);
  const playRetry = useCallback(() => playTone(220, 180, 0.16, 0.07), [playTone]);
  const playSuccess = useCallback(() => {
    playTone(523.25, 523.25, 0.12, 0.07, 0);
    playTone(659.25, 659.25, 0.12, 0.07, 0.11);
    playTone(783.99, 783.99, 0.2, 0.08, 0.22);
  }, [playTone]);
  const playFanfare = useCallback(() => {
    playTone(523.25, 523.25, 0.11, 0.075, 0);
    playTone(659.25, 659.25, 0.11, 0.075, 0.09);
    playTone(783.99, 783.99, 0.12, 0.08, 0.18);
    playTone(1046.5, 1046.5, 0.28, 0.09, 0.28);
  }, [playTone]);

  const playAnimalCall = useCallback(
    (animalId: string, intensity = 1) => {
      const ctx = getContext();
      if (!ctx) return false;
      return synthesizeAnimalCall(ctx, animalId, intensity * clampedVol);
    },
    [getContext, clampedVol],
  );

  return { playBubble, playSonar, playSuccess, playFanfare, playRetry, playAnimalCall };
}
