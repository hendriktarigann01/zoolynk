/**
 * Purpose: Align and split ElevenLabs audio (single full file or per-block files) into WAV clips via Viterbi DP and rebuild sprite.
 * Caller: npm run voice:parse
 * Dependencies: node:child_process, node:fs, node:path, node:util, ../src/lib/content/voice-manifest
 * Main Exports: none.
 * Side Effects: writes .cache/tts/elevenlabs/*.wav and triggers npm run build:voice -- --no-gemini.
 */

import { execFile, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { promisify } from "node:util";
import {
  getVoiceBlocksForBatch,
  getVoiceEntriesForBatch,
  type VoiceBatchId,
} from "../src/lib/content/voice-manifest.ts";

const REGION_ARG = process.argv.find((arg) => arg.startsWith("--region="))?.split("=")[1];
const BATCH_ID = (REGION_ARG || "terumbu-karang") as VoiceBatchId;
const VOICE_BLOCKS = getVoiceBlocksForBatch(BATCH_ID);
const VOICE_ENTRIES = getVoiceEntriesForBatch(BATCH_ID);

const execFileAsync = promisify(execFile);
const RAW_DIR = resolve("audio-raw/elevenlabs");
const OUT_CACHE = resolve(".cache/tts/elevenlabs");
const SAMPLE_RATE = 24000;
const BYTES_PER_SEC = SAMPLE_RATE * 2;
const FRAME_SAMPLES = Math.round(SAMPLE_RATE * 0.02);
const FRAME_BYTES = FRAME_SAMPLES * 2;

function pcmToWav(pcm: Buffer): Buffer {
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(SAMPLE_RATE, 24);
  header.writeUInt32LE(BYTES_PER_SEC, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

function frameRms(pcm: Buffer, frameIndex: number): number {
  const start = frameIndex * FRAME_BYTES;
  let sumSq = 0;
  for (let i = 0; i < FRAME_SAMPLES; i += 1) {
    const sample = pcm.readInt16LE(start + i * 2);
    sumSq += sample * sample;
  }
  return Math.sqrt(sumSq / FRAME_SAMPLES);
}

function trimSilenceFrames(pcm: Buffer, threshold: number, padFrames: number): Buffer {
  const totalFrames = Math.floor(pcm.length / FRAME_BYTES);
  if (totalFrames <= 0) return pcm;
  let first = -1;
  let last = -1;
  for (let f = 0; f < totalFrames; f += 1) {
    if (frameRms(pcm, f) >= threshold) {
      if (first === -1) first = f;
      last = f;
    }
  }
  if (first === -1) return pcm;
  const startFrame = Math.max(0, first - padFrames);
  const endFrame = Math.min(totalFrames, last + 1 + padFrames);
  return pcm.subarray(startFrame * FRAME_BYTES, endFrame * FRAME_BYTES);
}

function alignBatchPcm(
  rawPcm: Buffer,
  texts: string[],
): { parts: Buffer[] | null; foundGaps: number; mismatches: number } {
  const totalFramesRaw = Math.floor(rawPcm.length / FRAME_BYTES);
  if (totalFramesRaw <= 0 || texts.length === 0) {
    return { parts: null, foundGaps: 0, mismatches: texts.length };
  }

  const rms = new Float32Array(totalFramesRaw);
  for (let f = 0; f < totalFramesRaw; f += 1) {
    rms[f] = frameRms(rawPcm, f);
  }

  let first = 0;
  let last = totalFramesRaw - 1;
  while (first < totalFramesRaw && rms[first] < 300) first += 1;
  while (last > first && rms[last] < 300) last -= 1;

  if (texts.length === 1) {
    const seg = trimSilenceFrames(rawPcm.subarray(first * FRAME_BYTES, (last + 1) * FRAME_BYTES), 300, 3);
    const dur = seg.length / BYTES_PER_SEC;
    return {
      parts: dur >= 0.3 ? [seg] : null,
      foundGaps: 0,
      mismatches: dur >= 0.3 ? 0 : 1,
    };
  }

  const gaps: { start: number; end: number; dur: number }[] = [];
  let runStart = -1;
  for (let f = first; f <= last; f += 1) {
    if (rms[f] < 380) {
      if (runStart === -1) runStart = f;
    } else if (runStart !== -1) {
      if (f - runStart >= 8) {
        gaps.push({ start: runStart, end: f, dur: (f - runStart) * 0.02 });
      }
      runStart = -1;
    }
  }

  const boundaries = [
    { start: first, end: first, dur: 0 },
    ...gaps,
    { start: last + 1, end: last + 1, dur: 0 },
  ];
  const m = boundaries.length;
  const n = texts.length;
  if (m - 2 < n - 1) {
    return { parts: null, foundGaps: gaps.length, mismatches: n };
  }

  let speechFrames = 0;
  for (let f = first; f <= last; f += 1) {
    if (rms[f] >= 380) speechFrames += 1;
  }
  const totalChars = texts.reduce((sum, text) => sum + text.length, 0);
  const avgCps = Math.max(8, Math.min(24, totalChars / Math.max(speechFrames * 0.02, 0.5)));

  const pref = new Int32Array(totalFramesRaw + 1);
  for (let f = 0; f < totalFramesRaw; f += 1) {
    pref[f + 1] = pref[f] + (rms[f] >= 350 ? 1 : 0);
  }

  const inf = 1e18;
  const dp = Array.from({ length: n + 1 }, () => new Float64Array(m).fill(inf));
  const prev = Array.from({ length: n + 1 }, () => new Int32Array(m).fill(-1));
  dp[0][0] = 0;

  for (let i = 1; i <= n; i += 1) {
    const expectedSpeech = 0.15 + texts[i - 1].length / avgCps;
    const minJ = i === n ? m - 1 : i;
    const maxJ = i === n ? m - 1 : m - 1 - (n - i);
    for (let j = minJ; j <= maxJ; j += 1) {
      const gapBonus = i === n ? 0 : -Math.min(boundaries[j].dur, 1.4) * 2.2;
      let best = inf;
      let bestP = -1;
      for (let p = i - 1; p < j; p += 1) {
        if (dp[i - 1][p] >= inf) continue;
        const a = boundaries[p].end;
        const b = boundaries[j].start;
        const wallDur = (b - a) * 0.02;
        if (wallDur < 0.25) continue;
        const spDur = (pref[b] - pref[a]) * 0.02;
        const ratioErr = (spDur - expectedSpeech) / Math.max(expectedSpeech, 0.55);
        const wallErr = Math.max(0, wallDur - expectedSpeech * 1.15) / Math.max(expectedSpeech, 0.7);
        const cost = dp[i - 1][p] + ratioErr * ratioErr * 12 + wallErr * wallErr * 3 + gapBonus;
        if (cost < best) {
          best = cost;
          bestP = p;
        }
      }
      dp[i][j] = best;
      prev[i][j] = bestP;
    }
  }

  if (dp[n][m - 1] >= inf) {
    return { parts: null, foundGaps: gaps.length, mismatches: n };
  }

  const path = new Array<number>(n + 1);
  path[n] = m - 1;
  for (let i = n; i >= 1; i -= 1) {
    path[i - 1] = prev[i][path[i]];
  }

  const segments: Buffer[] = [];
  let mismatches = 0;
  for (let i = 0; i < n; i += 1) {
    const startByte = boundaries[path[i]].end * FRAME_BYTES;
    const endByte = boundaries[path[i + 1]].start * FRAME_BYTES;
    const seg = trimSilenceFrames(rawPcm.subarray(startByte, endByte), 300, 3);
    const durSec = seg.length / BYTES_PER_SEC;
    const cps = texts[i].length / Math.max(durSec, 0.1);
    if (durSec < 0.3 || cps < 6 || cps > 28) {
      mismatches += 1;
      console.warn(`Peringatan durasi klip #${i + 1} ("${texts[i].slice(0, 28)}..."): ${durSec.toFixed(2)}s (cps ${cps.toFixed(1)})`);
    }
    segments.push(seg);
  }

  return { parts: segments, foundGaps: gaps.length, mismatches };
}

function findRawBlockFile(blockId: string): string | null {
  for (const ext of ["mp3", "wav", "m4a"]) {
    const candidate = join(RAW_DIR, `${blockId}.${ext}`);
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

const BATCH_FILE_CANDIDATES: Record<VoiceBatchId, string[]> = {
  "terumbu-karang": ["all", "voice-script-elevenlabs"],
  "terumbu-karang-batch2": ["voice-script-terumbu-batch2", "terumbu-karang-batch2"],
  "hutan-tropis-asia": ["voice-script-hutan-tropis", "hutan-tropis-asia"],
  "sungai-danau-rawa": ["voice-script-sungai-rawa", "sungai-danau-rawa"],
};

function findSingleFullFile(): string | null {
  for (const base of BATCH_FILE_CANDIDATES[BATCH_ID] ?? []) {
    for (const ext of ["mp3", "wav", "m4a"]) {
      const candidate = join(RAW_DIR, `${base}.${ext}`);
      if (existsSync(candidate)) return candidate;
    }
  }
  const audioFiles = readdirSync(RAW_DIR).filter((name) =>
    [".mp3", ".wav", ".m4a"].includes(extname(name).toLowerCase()),
  );
  if (audioFiles.length === 1 && !VOICE_BLOCKS.some((b) => audioFiles[0].startsWith(b.blockId))) {
    return join(RAW_DIR, audioFiles[0]);
  }
  return null;
}

async function decodeToPcm(filePath: string): Promise<Buffer> {
  const { stdout } = await execFileAsync(
    "ffmpeg",
    ["-v", "error", "-i", filePath, "-f", "s16le", "-acodec", "pcm_s16le", "-ar", String(SAMPLE_RATE), "-ac", "1", "-"],
    { encoding: "buffer", maxBuffer: 64 * 1024 * 1024 },
  );
  return stdout as Buffer;
}

async function main() {
  mkdirSync(RAW_DIR, { recursive: true });
  mkdirSync(OUT_CACHE, { recursive: true });

  const singleFile = findSingleFullFile();
  if (singleFile) {
    const pcm = await decodeToPcm(singleFile);
    const { parts, foundGaps, mismatches } = alignBatchPcm(
      pcm,
      VOICE_ENTRIES.map(([, text]) => text),
    );
    if (!parts) {
      throw new Error(
        `Gagal split file penuh (${singleFile}): butuh ${VOICE_ENTRIES.length - 1} jeda diam, terdeteksi ${foundGaps}.`,
      );
    }
    VOICE_ENTRIES.forEach(([slug], idx) => {
      writeFileSync(join(OUT_CACHE, `${slug}.wav`), pcmToWav(parts[idx]));
    });
    console.log(
      `[OK] ${singleFile}: ${VOICE_ENTRIES.length} klip dipotong ke .cache/tts/elevenlabs/ (${mismatches} mismatch)`,
    );
  } else {
    let parsedBlocks = 0;
    let missingBlocks = 0;
    let failedBlocks = 0;

    for (const block of VOICE_BLOCKS) {
      const rawFile = findRawBlockFile(block.blockId);
      if (!rawFile) {
        missingBlocks += 1;
        console.log(`[MISSING] ${block.blockId}.mp3 belum ada di audio-raw/elevenlabs/`);
        continue;
      }

      const pcm = await decodeToPcm(rawFile);
      const { parts, foundGaps, mismatches } = alignBatchPcm(
        pcm,
        block.entries.map(([, text]) => text),
      );
      if (!parts) {
        failedBlocks += 1;
        console.warn(
          `[GAGAL SPLIT] ${block.blockId}: butuh ${block.entries.length - 1} jeda diam, terdeteksi ${foundGaps}.`,
        );
        continue;
      }

      block.entries.forEach(([slug], idx) => {
        writeFileSync(join(OUT_CACHE, `${slug}.wav`), pcmToWav(parts[idx]));
      });
      parsedBlocks += 1;
      console.log(
        `[OK] ${block.blockId}: ${block.entries.length} klip dipotong ke .cache/tts/elevenlabs/ (${mismatches} mismatch)`,
      );
    }

    console.log(
      `Ringkasan parse: ${parsedBlocks} blok OK, ${missingBlocks} belum ada, ${failedBlocks} gagal split.`,
    );
  }

  const built = spawnSync(
    "node",
    [
      "--experimental-strip-types",
      "scripts/build-voice-assets.mts",
      "--no-gemini",
      `--region=${BATCH_ID}`,
    ],
    { stdio: "inherit" },
  );
  if (built.status !== 0) {
    process.exit(built.status ?? 1);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
