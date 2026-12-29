/**
 * Purpose: Zero-asset Web Audio API multi-layered biome BGM + ambient nature foley with narration ducking.
 * Caller: PlayClient
 * Dependencies: react, ./audio-context
 * Main Exports: useAmbientAudio
 * Side Effects: schedules Web Audio synthesizer voices and ambient noise on shared AudioContext.
 */

"use client";

import { useEffect, useRef } from "react";
import { getSharedAudioContext, subscribeAudioUnlock } from "./audio-context";

interface BiomeMusicConfig {
  stepMs: number;
  filterType: BiquadFilterType;
  filterHz: number;
  filterQ: number;
  noiseGain: number;
  melodyWave: OscillatorType;
  melody: readonly (number | null)[];
  bass: readonly (number | null)[];
  chords: readonly (readonly [number, number, number])[];
  foley: "bubbles" | "birds" | "frogs";
}

// 16-step (eighth-note) joyful loops per biome
const BIOME_CONFIGS: Record<string, BiomeMusicConfig> = {
  "terumbu-karang": {
    stepMs: 320,
    filterType: "lowpass",
    filterHz: 240,
    filterQ: 1.3,
    noiseGain: 0.06,
    melodyWave: "triangle",
    melody: [523.25, null, 659.25, 783.99, 659.25, null, 587.33, 523.25, 440.0, null, 523.25, 659.25, 587.33, null, 392.0, null],
    bass: [130.81, null, null, null, 174.61, null, null, null, 196.0, null, null, null, 130.81, null, null, null],
    chords: [
      [261.63, 329.63, 392.0],
      [261.63, 349.23, 440.0],
      [246.94, 293.66, 392.0],
      [261.63, 329.63, 392.0],
    ],
    foley: "bubbles",
  },
  "hutan-tropis-asia": {
    stepMs: 295,
    filterType: "bandpass",
    filterHz: 680,
    filterQ: 1.0,
    noiseGain: 0.04,
    melodyWave: "triangle",
    melody: [587.33, 659.25, 783.99, null, 880.0, 783.99, 659.25, null, 587.33, 783.99, 880.0, 987.77, 880.0, null, 783.99, null],
    bass: [146.83, null, null, 146.83, 196.0, null, null, 196.0, 220.0, null, null, 220.0, 146.83, null, null, null],
    chords: [
      [293.66, 392.0, 440.0],
      [293.66, 369.99, 440.0],
      [246.94, 329.63, 392.0],
      [293.66, 392.0, 440.0],
    ],
    foley: "birds",
  },
  "sungai-danau-rawa": {
    stepMs: 305,
    filterType: "bandpass",
    filterHz: 760,
    filterQ: 0.85,
    noiseGain: 0.048,
    melodyWave: "sine",
    melody: [392.0, null, 493.88, 587.33, 659.25, null, 587.33, 493.88, 440.0, null, 523.25, 587.33, 493.88, null, 392.0, null],
    bass: [196.0, null, null, null, 164.81, null, null, null, 146.83, null, null, null, 196.0, null, null, null],
    chords: [
      [196.0, 246.94, 293.66],
      [220.0, 261.63, 329.63],
      [196.0, 293.66, 349.23],
      [196.0, 246.94, 293.66],
    ],
    foley: "frogs",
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

function schedulePluckNote(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  when: number,
  duration: number,
  peak: number,
  wave: OscillatorType,
) {
  const osc = ctx.createOscillator();
  const harmonic = ctx.createOscillator();
  const gain = ctx.createGain();
  const hGain = ctx.createGain();

  osc.type = wave;
  osc.frequency.setValueAtTime(freq, when);

  harmonic.type = "sine";
  harmonic.frequency.setValueAtTime(freq * 2, when);

  gain.gain.setValueAtTime(0.0005, when);
  gain.gain.exponentialRampToValueAtTime(peak, when + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0005, when + duration);

  hGain.gain.setValueAtTime(0.0005, when);
  hGain.gain.exponentialRampToValueAtTime(peak * 0.22, when + 0.01);
  hGain.gain.exponentialRampToValueAtTime(0.0005, when + duration * 0.55);

  osc.connect(gain);
  harmonic.connect(hGain);
  gain.connect(dest);
  hGain.connect(dest);

  osc.start(when);
  harmonic.start(when);
  osc.stop(when + duration + 0.03);
  harmonic.stop(when + duration + 0.03);
}

function schedulePadChord(
  ctx: AudioContext,
  dest: AudioNode,
  freqs: readonly [number, number, number],
  when: number,
  duration: number,
) {
  for (const freq of freqs) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, when);
    gain.gain.setValueAtTime(0.0005, when);
    gain.gain.linearRampToValueAtTime(0.016, when + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.0005, when + duration);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(when);
    osc.stop(when + duration + 0.04);
  }
}

function scheduleFoley(
  ctx: AudioContext,
  dest: AudioNode,
  foley: BiomeMusicConfig["foley"],
  when: number,
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";

  let duration = 0.13;
  let peak = 0.022;
  let attack = 0.025;

  if (foley === "bubbles") {
    osc.frequency.setValueAtTime(340, when);
    osc.frequency.exponentialRampToValueAtTime(760, when + 0.11);
    duration = 0.12;
    attack = 0.02;
  } else if (foley === "birds") {
    osc.frequency.setValueAtTime(1450, when);
    osc.frequency.exponentialRampToValueAtTime(2150, when + 0.08);
    osc.frequency.exponentialRampToValueAtTime(1650, when + 0.17);
    duration = 0.19;
    peak = 0.024;
    attack = 0.03;
  } else {
    osc.frequency.setValueAtTime(210, when);
    osc.frequency.exponentialRampToValueAtTime(290, when + 0.09);
  }

  gain.gain.setValueAtTime(0.0005, when);
  gain.gain.exponentialRampToValueAtTime(peak, when + attack);
  gain.gain.exponentialRampToValueAtTime(0.0005, when + duration);
  osc.connect(gain);
  gain.connect(dest);
  osc.start(when);
  osc.stop(when + duration + 0.02);
}

export function useAmbientAudio(
  regionId: string,
  muted: boolean,
  volume: number,
  ducked: boolean,
) {
  const masterRef = useRef<GainNode | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const targetGainRef = useRef(0);

  const clampedVol = Math.max(0, Math.min(1, volume));
  const desiredGain = muted ? 0 : clampedVol * 0.36 * (ducked ? 0.28 : 1);

  useEffect(() => {
    targetGainRef.current = desiredGain;
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master) return;
    master.gain.setTargetAtTime(desiredGain, ctx.currentTime, 0.14);
  }, [desiredGain]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const cfg = BIOME_CONFIGS[regionId] ?? BIOME_CONFIGS["terumbu-karang"];
    let disposed = false;
    let timerId: number | null = null;
    let noiseSrc: AudioBufferSourceNode | null = null;
    let lfoOsc: OscillatorNode | null = null;
    let warmthFilter: BiquadFilterNode | null = null;
    let step = 0;

    const initGraph = () => {
      if (disposed || masterRef.current) return;
      const ctx = getSharedAudioContext();
      if (!ctx) return;
      ctxRef.current = ctx;

      const warmth = ctx.createBiquadFilter();
      warmth.type = "lowpass";
      warmth.frequency.value = 3200;
      warmth.connect(ctx.destination);
      warmthFilter = warmth;

      const master = ctx.createGain();
      master.gain.setValueAtTime(targetGainRef.current, ctx.currentTime);
      master.connect(warmth);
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

        const now = ctx.currentTime + 0.03;
        const idx = step % cfg.melody.length;
        const noteHz = cfg.melody[idx];
        const bassHz = cfg.bass[idx];

        if (noteHz) {
          schedulePluckNote(ctx, master, noteHz, now, 0.42, 0.055, cfg.melodyWave);
        }
        if (bassHz) {
          schedulePluckNote(ctx, master, bassHz, now, 0.55, 0.045, "sine");
        }
        if (idx % 4 === 0) {
          const chord = cfg.chords[Math.floor(idx / 4) % cfg.chords.length];
          schedulePadChord(ctx, master, chord, now, (cfg.stepMs * 3.8) / 1000);
        }
        if (step % 11 === 5) {
          scheduleFoley(ctx, master, cfg.foley, now + 0.08);
        }

        step += 1;
      }, cfg.stepMs);
    };

    initGraph();
    const unsubUnlock = subscribeAudioUnlock(() => {
      initGraph();
    });

    return () => {
      disposed = true;
      unsubUnlock();
      if (timerId !== null) window.clearInterval(timerId);
      try {
        noiseSrc?.stop();
        lfoOsc?.stop();
      } catch {
        // Ignore already-stopped nodes during teardown
      }
      noiseSrc?.disconnect();
      lfoOsc?.disconnect();
      masterRef.current?.disconnect();
      warmthFilter?.disconnect();
      masterRef.current = null;
      ctxRef.current = null;
    };
  }, [regionId]);
}
