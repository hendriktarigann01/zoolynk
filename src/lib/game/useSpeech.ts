/**
 * Purpose: Indonesian narration via per-region Web Audio sprite with Indonesian-only speech fallback.
 * Caller: pages, panels, hooks.
 * Dependencies: react, ../content/voice-manifest, ./audio-context, ./store
 * Main Exports: useSpeech
 * Side Effects: fetches and decodes /assets/voice/<region>.{mp3,json} once per session.
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { resolveVoiceSlug } from "@/lib/content/voice-manifest";
import {
  ensureAudioUnlocked,
  getSharedAudioContext,
  subscribeAudioUnlock,
} from "./audio-context";
import { DEFAULT_AUDIO_SETTINGS, useGameStore } from "./store";

type CueMap = Record<string, [number, number]>;

interface SpriteCacheEntry {
  buffer: AudioBuffer;
  cues: CueMap;
}

const spriteCache = new Map<string, SpriteCacheEntry>();
const loadPromises = new Map<string, Promise<void>>();

function preloadRegionSprite(spriteId: string): Promise<void> {
  if (spriteCache.has(spriteId)) return Promise.resolve();
  const existing = loadPromises.get(spriteId);
  if (existing) return existing;

  const p = (async () => {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    const [cueRes, audioRes] = await Promise.all([
      fetch(`/assets/voice/${spriteId}.json`, { cache: "no-cache" }),
      fetch(`/assets/voice/${spriteId}.mp3`, { cache: "no-cache" }),
    ]);
    if (!cueRes.ok || !audioRes.ok) {
      loadPromises.delete(spriteId);
      return;
    }
    const cues = (await cueRes.json()) as CueMap;
    const arrayBuf = await audioRes.arrayBuffer();
    const buffer = await ctx.decodeAudioData(arrayBuf);
    spriteCache.set(spriteId, { buffer, cues });
  })().catch(() => {
    loadPromises.delete(spriteId);
  });

  loadPromises.set(spriteId, p);
  return p;
}

function findIndonesianVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  return (
    window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("id")) ?? null
  );
}

function findCachedClip(
  slug: string,
  regionId: string,
): { buffer: AudioBuffer; start: number; duration: number } | null {
  const order = regionId === "terumbu-karang" ? ["terumbu-karang"] : [regionId, "terumbu-karang"];
  for (const id of order) {
    const entry = spriteCache.get(id);
    const cue = entry?.cues[slug];
    if (entry && cue) {
      return { buffer: entry.buffer, start: cue[0], duration: cue[1] };
    }
  }
  return null;
}

function speakTtsFallback(
  text: string,
  voice: SpeechSynthesisVoice | null,
  volume: number,
  onDone?: () => void,
): void {
  // Never fall back to a non-Indonesian OS voice (prevents stray English pronunciation)
  if (!voice || typeof window === "undefined" || !("speechSynthesis" in window)) {
    onDone?.();
    return;
  }
  const utter = new SpeechSynthesisUtterance(text);
  utter.voice = voice;
  utter.lang = "id-ID";
  utter.rate = 0.96;
  utter.volume = volume;
  if (onDone) {
    utter.onend = onDone;
    utter.onerror = onDone;
  }
  window.speechSynthesis.speak(utter);
}

export function useSpeech(regionId = "terumbu-karang") {
  const audio = useGameStore((state) => state.audio ?? DEFAULT_AUDIO_SETTINGS);
  const setAudioSettings = useGameStore((state) => state.setAudioSettings);
  const enabled = !audio.voiceMuted && audio.voiceVolume > 0.01;
  const [speakingRaw, setSpeakingRaw] = useState(false);
  const enabledRef = useRef(enabled);
  const volumeRef = useRef(audio.voiceVolume);
  const activeSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const idVoiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const playSeqRef = useRef(0);
  const lastSpokenRef = useRef<{ text: string; at: number } | null>(null);
  const pendingAutoplayRef = useRef<string | null>(null);

  const stopPlayback = useCallback(() => {
    playSeqRef.current += 1;
    pendingAutoplayRef.current = null;
    if (activeSourceRef.current) {
      try {
        activeSourceRef.current.stop();
      } catch {
        activeSourceRef.current = null;
      }
      activeSourceRef.current?.disconnect();
      activeSourceRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const stop = useCallback(() => {
    stopPlayback();
    setSpeakingRaw(false);
  }, [stopPlayback]);

  useEffect(() => {
    enabledRef.current = enabled;
    volumeRef.current = Math.max(0, Math.min(1, audio.voiceVolume));
    if (!enabled) stopPlayback();
  }, [enabled, audio.voiceVolume, stopPlayback]);

  const startClip = useCallback(
    (ctx: AudioContext, hit: { buffer: AudioBuffer; start: number; duration: number }, seq: number) => {
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      gain.gain.value = volumeRef.current;
      source.buffer = hit.buffer;
      source.connect(gain);
      gain.connect(ctx.destination);
      source.onended = () => {
        if (seq === playSeqRef.current) {
          setSpeakingRaw(false);
        }
      };
      setSpeakingRaw(true);
      source.start(0, hit.start, hit.duration);
      activeSourceRef.current = source;
    },
    [],
  );

  const runTtsFallback = useCallback((text: string, seq: number) => {
    setSpeakingRaw(true);
    speakTtsFallback(text, idVoiceRef.current, volumeRef.current, () => {
      if (seq === playSeqRef.current) setSpeakingRaw(false);
    });
  }, []);

  const speak = useCallback(
    (text: string, options?: { force?: boolean }) => {
      if (!enabledRef.current) return;
      const clean = text.trim();
      const now = Date.now();
      if (
        !options?.force &&
        lastSpokenRef.current &&
        lastSpokenRef.current.text === clean &&
        now - lastSpokenRef.current.at < 700
      ) {
        return;
      }
      lastSpokenRef.current = { text: clean, at: now };
      stop();

      const slug = resolveVoiceSlug(text, regionId);
      const seq = playSeqRef.current;

      if (!slug) {
        runTtsFallback(text, seq);
        return;
      }

      void (async () => {
        const ctx = await ensureAudioUnlocked();
        if (seq !== playSeqRef.current || !enabledRef.current) return;

        if (!ctx) {
          runTtsFallback(text, seq);
          return;
        }

        if (ctx.state === "suspended") {
          pendingAutoplayRef.current = text;
          return;
        }

        const hit = findCachedClip(slug, regionId);
        if (hit) {
          startClip(ctx, hit, seq);
          return;
        }

        await Promise.all([
          preloadRegionSprite(regionId),
          preloadRegionSprite("terumbu-karang"),
        ]);
        if (seq !== playSeqRef.current || !enabledRef.current) return;

        const unlocked = await ensureAudioUnlocked();
        if (seq !== playSeqRef.current || !enabledRef.current) return;

        if (!unlocked || unlocked.state === "suspended") {
          pendingAutoplayRef.current = text;
          return;
        }

        const loadedHit = findCachedClip(slug, regionId);
        if (loadedHit) {
          startClip(unlocked, loadedHit, seq);
          return;
        }
        runTtsFallback(text, seq);
      })();
    },
    [regionId, stop, startClip, runTtsFallback],
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    void preloadRegionSprite("terumbu-karang");
    if (regionId !== "terumbu-karang") {
      void preloadRegionSprite(regionId);
    }

    const unsubUnlock = subscribeAudioUnlock(() => {
      const queued = pendingAutoplayRef.current;
      if (queued && enabledRef.current) {
        pendingAutoplayRef.current = null;
        speak(queued, { force: true });
      }
    });

    if (!("speechSynthesis" in window)) {
      return () => {
        unsubUnlock();
        stop();
      };
    }

    const syncVoice = () => {
      idVoiceRef.current = findIndonesianVoice();
    };
    syncVoice();
    window.speechSynthesis.addEventListener("voiceschanged", syncVoice);
    return () => {
      unsubUnlock();
      window.speechSynthesis.removeEventListener("voiceschanged", syncVoice);
      stop();
    };
  }, [regionId, stop, speak]);

  const toggle = useCallback(
    () => setAudioSettings({ voiceMuted: !audio.voiceMuted }),
    [setAudioSettings, audio.voiceMuted],
  );

  return { speak, stop, speaking: enabled && speakingRaw, enabled, toggle };
}
