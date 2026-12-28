/**
 * Purpose: Indonesian narration via per-region Web Audio sprite with Indonesian-only speech fallback.
 * Caller: pages, panels, hooks.
 * Dependencies: react, ../content/voice-manifest
 * Main Exports: useSpeech
 * Side Effects: fetches and decodes /assets/voice/<region>.{mp3,json} once per session.
 */

"use client";

import { useCallback, useEffect, useRef } from "react";
import { resolveVoiceSlug } from "@/lib/content/voice-manifest";
import { DEFAULT_AUDIO_SETTINGS, useGameStore } from "@/lib/game/store";

type CueMap = Record<string, [number, number]>;

interface SpriteCacheEntry {
  buffer: AudioBuffer;
  cues: CueMap;
}

let sharedCtx: AudioContext | null = null;
const spriteCache = new Map<string, SpriteCacheEntry>();
const loadPromises = new Map<string, Promise<void>>();

function ensureAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) sharedCtx = new AudioCtx();
  if (sharedCtx.state === "suspended") {
    void sharedCtx.resume().catch(() => undefined);
  }
  return sharedCtx;
}

function preloadRegionSprite(spriteId: string): Promise<void> {
  if (spriteCache.has(spriteId)) return Promise.resolve();
  const existing = loadPromises.get(spriteId);
  if (existing) return existing;

  const p = (async () => {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    const [cueRes, audioRes] = await Promise.all([
      fetch(`/assets/voice/${spriteId}.json`, { cache: "no-cache" }),
      fetch(`/assets/voice/${spriteId}.mp3`, { cache: "no-cache" }),
    ]);
    if (!cueRes.ok || !audioRes.ok) return;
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

export function useSpeech(regionId = "terumbu-karang") {
  const audio = useGameStore((state) => state.audio ?? DEFAULT_AUDIO_SETTINGS);
  const setAudioSettings = useGameStore((state) => state.setAudioSettings);
  const enabled = !audio.voiceMuted && audio.voiceVolume > 0.01;
  const enabledRef = useRef(enabled);
  const volumeRef = useRef(audio.voiceVolume);
  const activeSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const idVoiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const playSeqRef = useRef(0);

  const stop = useCallback(() => {
    playSeqRef.current += 1;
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

  useEffect(() => {
    enabledRef.current = enabled;
    volumeRef.current = Math.max(0, Math.min(1, audio.voiceVolume));
    if (!enabled) stop();
  }, [enabled, audio.voiceVolume, stop]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    void preloadRegionSprite("terumbu-karang");
    if (regionId !== "terumbu-karang") {
      void preloadRegionSprite(regionId);
    }
    if (!("speechSynthesis" in window)) return;
    const syncVoice = () => {
      idVoiceRef.current = findIndonesianVoice();
    };
    syncVoice();
    window.speechSynthesis.addEventListener("voiceschanged", syncVoice);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", syncVoice);
      stop();
    };
  }, [regionId, stop]);

  const speak = useCallback(
    (text: string) => {
      if (!enabledRef.current) return;
      stop();

      const slug = resolveVoiceSlug(text, regionId);
      const ctx = ensureAudioContext();

      if (slug && ctx) {
        const hit = findCachedClip(slug, regionId);
        if (hit) {
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          gain.gain.value = volumeRef.current;
          source.buffer = hit.buffer;
          source.connect(gain);
          gain.connect(ctx.destination);
          source.start(0, hit.start, hit.duration);
          activeSourceRef.current = source;
          return;
        }

        const seq = ++playSeqRef.current;
        void Promise.all([
          preloadRegionSprite(regionId),
          preloadRegionSprite("terumbu-karang"),
        ]).then(() => {
          if (seq !== playSeqRef.current || !enabledRef.current) return;
          const loadedHit = findCachedClip(slug, regionId);
          if (loadedHit) {
            stop();
            const source = ctx.createBufferSource();
            const gain = ctx.createGain();
            gain.gain.value = volumeRef.current;
            source.buffer = loadedHit.buffer;
            source.connect(gain);
            gain.connect(ctx.destination);
            source.start(0, loadedHit.start, loadedHit.duration);
            activeSourceRef.current = source;
            return;
          }
          if (
            typeof window !== "undefined" &&
            "speechSynthesis" in window &&
            idVoiceRef.current
          ) {
            const utter = new SpeechSynthesisUtterance(text);
            utter.voice = idVoiceRef.current;
            utter.lang = "id-ID";
            utter.rate = 0.96;
            utter.volume = volumeRef.current;
            window.speechSynthesis.speak(utter);
          }
        });
        return;
      }

      if (
        typeof window !== "undefined" &&
        "speechSynthesis" in window &&
        idVoiceRef.current
      ) {
        const utter = new SpeechSynthesisUtterance(text);
        utter.voice = idVoiceRef.current;
        utter.lang = "id-ID";
        utter.rate = 0.96;
        utter.volume = volumeRef.current;
        window.speechSynthesis.speak(utter);
      }
    },
    [regionId, stop],
  );

  const toggle = useCallback(
    () => setAudioSettings({ voiceMuted: !audio.voiceMuted }),
    [setAudioSettings, audio.voiceMuted],
  );

  return { speak, stop, enabled, toggle };
}
