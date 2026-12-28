/**
 * Purpose: Zero-asset Web Audio API biome ambient soundscape + soft pentatonic BGM loop with ducking.
 * Caller: PlayClient
 * Dependencies: react
 * Main Exports: useAmbientAudio
 * Side Effects: allocates and cleans up Web Audio nodes and interval timers on user gesture.
 */

"use client";

import { useEffect, useRef } from "react";

interface BiomeSoundConfig {
  filterType: BiquadFilterType;
  filterHz: number;
  filterQ: number;
  noiseGain: number;
  notes: number[];
  noteWave: OscillatorType;
  noteIntervalMs: number;
  noteDuration: number;
  birdCalls: boolean;
}

const BIOME_CONFIGS: Record<string, BiomeSoundConfig> = {
  "terumbu-karang": {
    filterType: "lowpass",
    filterHz: 210,
    filterQ: 1.4,
    noiseGain: 0.075,
    notes: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
    noteWave: "sine",
    noteIntervalMs: 1450,
    noteDuration: 0.75,
    birdCalls: false,
  },
  "hutan-tropis-asia": {
    filterType: "bandpass",
    filterHz: 680,
    filterQ: 1.1,
    noiseGain: 0.045,
    notes: [392.0, 440.0, 493.88, 587.33, 659.25, 783.99],
    noteWave: "triangle",
    noteIntervalMs: 1250,
    noteDuration: 0.65,
    birdCalls: true,
  },
  "sungai-danau-rawa": {
    filterType: "bandpass",
    filterHz: 760,
    filterQ: 0.85,
    noiseGain: 0.055,
    notes: [293.66, 329.63, 392.0, 440.0, 523.25, 587.33],
    noteWave: "sine",
    noteIntervalMs: 1350,
    noteDuration: 0.7,
    birdCalls: false,
  },
};

function createPinkishNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const seconds = 3;
  const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.04) * 0.45));
  }
  return buffer;
}

export function useAmbientAudio(
  regionId: string,
  muted: boolean,
  volume: number,
  ducked: boolean,
) {
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const targetGainRef = useRef(0);

  const clampedVol = Math.max(0, Math.min(1, volume));
  const desiredGain = muted ? 0 : clampedVol * 0.34 * (ducked ? 0.35 : 1);

  useEffect(() => {
    targetGainRef.current = desiredGain;
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master) return;
    master.gain.setTargetAtTime(desiredGain, ctx.currentTime, 0.12);
  }, [desiredGain]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const cfg = BIOME_CONFIGS[regionId] ?? BIOME_CONFIGS["terumbu-karang"];
    let disposed = false;
    let timerId: number | null = null;
    let noiseSrc: AudioBufferSourceNode | null = null;
    let lfoOsc: OscillatorNode | null = null;
    let step = 0;

    const startGraph = () => {
      if (disposed || ctxRef.current) return;
      const ctx = new AudioCtx();
      ctxRef.current = ctx;

      const master = ctx.createGain();
      master.gain.setValueAtTime(targetGainRef.current, ctx.currentTime);
      master.connect(ctx.destination);
      masterRef.current = master;

      const noiseGain = ctx.createGain();
      noiseGain.gain.value = cfg.noiseGain;
      const filter = ctx.createBiquadFilter();
      filter.type = cfg.filterType;
      filter.frequency.value = cfg.filterHz;
      filter.Q.value = cfg.filterQ;

      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.14;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = cfg.filterHz * 0.22;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      lfoOsc = lfo;

      const src = ctx.createBufferSource();
      src.buffer = createPinkishNoiseBuffer(ctx);
      src.loop = true;
      src.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(master);
      src.start();
      noiseSrc = src;

      timerId = window.setInterval(() => {
        if (disposed || targetGainRef.current <= 0.002) return;
        if (ctx.state === "suspended") return;

        const now = ctx.currentTime;
        const noteHz = cfg.notes[(step * 3 + (step % 2)) % cfg.notes.length];
        step += 1;

        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = cfg.noteWave;
        osc.frequency.setValueAtTime(noteHz, now);
        g.gain.setValueAtTime(0.0005, now);
        g.gain.exponentialRampToValueAtTime(0.065, now + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0005, now + cfg.noteDuration);
        osc.connect(g);
        g.connect(master);
        osc.start(now);
        osc.stop(now + cfg.noteDuration + 0.03);

        if (cfg.birdCalls && step % 5 === 0) {
          const chirp = ctx.createOscillator();
          const cg = ctx.createGain();
          const chirpStart = now + 0.35;
          chirp.type = "sine";
          chirp.frequency.setValueAtTime(1450, chirpStart);
          chirp.frequency.exponentialRampToValueAtTime(2150, chirpStart + 0.09);
          chirp.frequency.exponentialRampToValueAtTime(1650, chirpStart + 0.18);
          cg.gain.setValueAtTime(0.0005, chirpStart);
          cg.gain.exponentialRampToValueAtTime(0.035, chirpStart + 0.03);
          cg.gain.exponentialRampToValueAtTime(0.0005, chirpStart + 0.2);
          chirp.connect(cg);
          cg.connect(master);
          chirp.start(chirpStart);
          chirp.stop(chirpStart + 0.22);
        }
      }, cfg.noteIntervalMs);
    };

    const unlock = () => {
      if (!ctxRef.current) {
        startGraph();
      }
      if (ctxRef.current && ctxRef.current.state === "suspended") {
        void ctxRef.current.resume().catch(() => undefined);
      }
    };

    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });

    return () => {
      disposed = true;
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      if (timerId !== null) window.clearInterval(timerId);
      try {
        noiseSrc?.stop();
        lfoOsc?.stop();
      } catch {
        // Ignore already-stopped nodes during cleanup
      }
      if (ctxRef.current) {
        void ctxRef.current.close().catch(() => undefined);
        ctxRef.current = null;
      }
      masterRef.current = null;
    };
  }, [regionId]);
}
