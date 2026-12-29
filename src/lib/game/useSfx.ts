/**
 * Purpose: Zero-asset Web Audio API underwater & jungle sound effects (PRD §5, §13).
 * Caller: PlayClient, KoleksiClient
 * Dependencies: react, ./animal-sfx, ./audio-context
 * Main Exports: useSfx
 * Side Effects: uses shared AudioContext unlocked on user gesture.
 */

"use client";

import { useCallback } from "react";
import { synthesizeAnimalCall } from "./animal-sfx";
import { ensureAudioUnlocked, getSharedAudioContext } from "./audio-context";

export function useSfx(enabled: boolean, volume = 1) {
  const clampedVol = Math.max(0, Math.min(1, volume));

  const withUnlockedContext = useCallback(
    (run: (ctx: AudioContext) => void) => {
      if (!enabled || clampedVol <= 0.01 || typeof window === "undefined") return false;
      const ctx = getSharedAudioContext();
      if (!ctx) return false;
      if (ctx.state === "running") {
        run(ctx);
        return true;
      }
      void ensureAudioUnlocked().then((ready) => {
        if (ready && ready.state === "running") {
          run(ready);
        }
      });
      return true;
    },
    [enabled, clampedVol],
  );

  const playTone = useCallback(
    (startHz: number, endHz: number, durationSec: number, gainPeak = 0.08, delaySec = 0) => {
      withUnlockedContext((ctx) => {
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
      });
    },
    [withUnlockedContext, clampedVol],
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
    (animalId: string, intensity = 1) =>
      withUnlockedContext((ctx) => {
        synthesizeAnimalCall(ctx, animalId, intensity * clampedVol);
      }),
    [withUnlockedContext, clampedVol],
  );

  return { playBubble, playSonar, playSuccess, playFanfare, playRetry, playAnimalCall };
}
