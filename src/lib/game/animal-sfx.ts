/**
 * Purpose: Subtle, zero-asset Web Audio API vocal calls for vocal animal species only (no fish/insects/reptiles).
 * Caller: useSfx
 * Dependencies: none.
 * Main Exports: VOCAL_ANIMAL_IDS, synthesizeAnimalCall
 * Side Effects: schedules short low-volume Oscillator/Gain nodes on the provided AudioContext.
 */

export const VOCAL_ANIMAL_IDS: ReadonlySet<string> = new Set([
  "harimau-sumatra",
  "macan-kumbang",
  "gajah-sumatra",
  "badak-jawa",
  "beruang-madu",
  "rusa-timor",
  "babi-hutan",
  "kera-hutan",
  "elang-jawa",
  "burung-tukan",
  "burung-nuri",
  "burung-hantu-hutan",
  "burung-kolibri",
  "merpati-hutan",
  "ular-sanca",
  "lebah-hutan",
  "lumba-lumba",
  "katak-rawa",
  "itik-rawa",
  "buaya-muara",
  "berang-berang",
]);

interface ToneStep {
  delay: number;
  dur: number;
  f0: number;
  f1: number;
  type?: OscillatorType;
  gain?: number;
}

function scheduleSteps(ctx: AudioContext, scale: number, steps: ToneStep[]): void {
  const now = ctx.currentTime;
  for (const s of steps) {
    const start = now + s.delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = s.type ?? "sine";
    osc.frequency.setValueAtTime(Math.max(30, s.f0), start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, s.f1), start + s.dur);
    const peak = Math.max(0.005, (s.gain ?? 0.045) * scale);
    g.gain.setValueAtTime(0.0005, start);
    g.gain.exponentialRampToValueAtTime(peak, start + Math.min(0.03, s.dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0005, start + s.dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + s.dur + 0.02);
  }
}

function scheduleHiss(ctx: AudioContext, scale: number, dur: number, freq: number, gainPeak: number): void {
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;

  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  filter.Q.value = 3.2;

  const g = ctx.createGain();
  const now = ctx.currentTime;
  g.gain.setValueAtTime(0.0005, now);
  g.gain.exponentialRampToValueAtTime(gainPeak * scale, now + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0005, now + dur);

  src.connect(filter);
  filter.connect(g);
  g.connect(ctx.destination);
  src.start(now);
  src.stop(now + dur + 0.02);
}

const CALL_RECIPES: Record<string, ToneStep[]> = {
  "harimau-sumatra": [{ delay: 0, dur: 0.42, f0: 115, f1: 72, type: "sawtooth", gain: 0.032 }],
  "macan-kumbang": [{ delay: 0, dur: 0.36, f0: 145, f1: 88, type: "sawtooth", gain: 0.028 }],
  "gajah-sumatra": [
    { delay: 0, dur: 0.14, f0: 210, f1: 390, type: "triangle", gain: 0.048 },
    { delay: 0.13, dur: 0.28, f0: 390, f1: 280, type: "triangle", gain: 0.042 },
  ],
  "badak-jawa": [{ delay: 0, dur: 0.28, f0: 95, f1: 68, type: "triangle", gain: 0.04 }],
  "beruang-madu": [{ delay: 0, dur: 0.32, f0: 130, f1: 92, type: "triangle", gain: 0.038 }],
  "rusa-timor": [{ delay: 0, dur: 0.22, f0: 440, f1: 310, type: "triangle", gain: 0.035 }],
  "babi-hutan": [
    { delay: 0, dur: 0.11, f0: 165, f1: 115, type: "sawtooth", gain: 0.028 },
    { delay: 0.14, dur: 0.12, f0: 175, f1: 120, type: "sawtooth", gain: 0.028 },
  ],
  "kera-hutan": [
    { delay: 0, dur: 0.08, f0: 680, f1: 960, type: "sine", gain: 0.038 },
    { delay: 0.11, dur: 0.08, f0: 760, f1: 1080, type: "sine", gain: 0.04 },
    { delay: 0.22, dur: 0.1, f0: 820, f1: 640, type: "sine", gain: 0.035 },
  ],
  "elang-jawa": [{ delay: 0, dur: 0.44, f0: 1550, f1: 1050, type: "sine", gain: 0.036 }],
  "burung-tukan": [
    { delay: 0, dur: 0.09, f0: 520, f1: 340, type: "triangle", gain: 0.04 },
    { delay: 0.14, dur: 0.09, f0: 540, f1: 320, type: "triangle", gain: 0.04 },
  ],
  "burung-nuri": [
    { delay: 0, dur: 0.11, f0: 1100, f1: 1650, type: "sine", gain: 0.038 },
    { delay: 0.14, dur: 0.13, f0: 1350, f1: 1850, type: "sine", gain: 0.036 },
  ],
  "burung-hantu-hutan": [
    { delay: 0, dur: 0.22, f0: 370, f1: 340, type: "sine", gain: 0.045 },
    { delay: 0.3, dur: 0.32, f0: 340, f1: 295, type: "sine", gain: 0.042 },
  ],
  "burung-kolibri": [
    { delay: 0, dur: 0.06, f0: 1950, f1: 2250, type: "sine", gain: 0.025 },
    { delay: 0.09, dur: 0.06, f0: 2050, f1: 2300, type: "sine", gain: 0.025 },
  ],
  "merpati-hutan": [
    { delay: 0, dur: 0.16, f0: 420, f1: 380, type: "sine", gain: 0.04 },
    { delay: 0.22, dur: 0.22, f0: 440, f1: 360, type: "sine", gain: 0.038 },
  ],
  "lebah-hutan": [{ delay: 0, dur: 0.26, f0: 215, f1: 235, type: "sawtooth", gain: 0.018 }],
  "lumba-lumba": [
    { delay: 0, dur: 0.16, f0: 980, f1: 1720, type: "sine", gain: 0.038 },
    { delay: 0.19, dur: 0.14, f0: 1420, f1: 2150, type: "sine", gain: 0.032 },
  ],
  "katak-rawa": [
    { delay: 0, dur: 0.1, f0: 190, f1: 285, type: "triangle", gain: 0.045 },
    { delay: 0.16, dur: 0.12, f0: 185, f1: 295, type: "triangle", gain: 0.045 },
  ],
  "itik-rawa": [
    { delay: 0, dur: 0.11, f0: 560, f1: 420, type: "sawtooth", gain: 0.026 },
    { delay: 0.15, dur: 0.12, f0: 540, f1: 400, type: "sawtooth", gain: 0.026 },
  ],
  "buaya-muara": [{ delay: 0, dur: 0.45, f0: 78, f1: 56, type: "triangle", gain: 0.045 }],
  "berang-berang": [
    { delay: 0, dur: 0.08, f0: 1220, f1: 1580, type: "sine", gain: 0.035 },
    { delay: 0.12, dur: 0.09, f0: 1320, f1: 1680, type: "sine", gain: 0.032 },
  ],
};

export function synthesizeAnimalCall(
  ctx: AudioContext,
  animalId: string,
  volumeScale = 1,
): boolean {
  if (!VOCAL_ANIMAL_IDS.has(animalId)) return false;
  const clamped = Math.max(0.15, Math.min(1.2, volumeScale));
  if (animalId === "ular-sanca") {
    scheduleHiss(ctx, clamped, 0.34, 2400, 0.032);
    return true;
  }
  const recipe = CALL_RECIPES[animalId];
  if (!recipe) return false;
  scheduleSteps(ctx, clamped, recipe);
  return true;
}
