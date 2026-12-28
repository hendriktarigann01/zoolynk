/**
 * Purpose: Compile all Indonesian voice lines into 1 audio sprite MP3 + JSON cue sheet with batched Gemini TTS.
 * Caller: npm run build:voice
 * Dependencies: node:child_process, node:fs, node:path, ../src/lib/content/voice-manifest
 * Main Exports: none.
 * Side Effects: caches TTS clips in .cache/tts/ and writes public/assets/voice/terumbu-karang.{mp3,json}.
 */

import { execFile } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import {
  getVoiceEntriesForBatch,
  type VoiceBatchId,
} from "../src/lib/content/voice-manifest.ts";

const REGION_ARG = process.argv.find((arg) => arg.startsWith("--region="))?.split("=")[1];
const BATCH_ID = (REGION_ARG || "terumbu-karang") as VoiceBatchId;
const TARGET_SPRITE_ID = BATCH_ID === "terumbu-karang-batch2" ? "terumbu-karang" : BATCH_ID;
const VOICE_ENTRIES =
  BATCH_ID === "terumbu-karang-batch2"
    ? [...getVoiceEntriesForBatch("terumbu-karang"), ...getVoiceEntriesForBatch("terumbu-karang-batch2")]
    : getVoiceEntriesForBatch(BATCH_ID);

const execFileAsync = promisify(execFile);
const OUT_DIR = resolve("public/assets/voice");
const CACHE_ROOT = resolve(".cache/tts");
const SAMPLE_RATE = 24000;
const BYTES_PER_SEC = SAMPLE_RATE * 2;
const GAP_BYTES = Math.round(BYTES_PER_SEC * 0.2);
const FRAME_SAMPLES = Math.round(SAMPLE_RATE * 0.02);
const FRAME_BYTES = FRAME_SAMPLES * 2;
const BATCH_SIZE = 8;
const REQUEST_GAP_MS = 21_000;

function loadDotEnv(): Record<string, string> {
  const map: Record<string, string> = {};
  for (const filename of [".env", ".env.local"]) {
    const envPath = resolve(filename);
    if (!existsSync(envPath)) continue;
    for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq > 0) {
        map[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
      }
    }
  }
  return map;
}

function isValidFile(filePath: string): boolean {
  return existsSync(filePath) && statSync(filePath).size > 1000;
}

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

function sleep(ms: number): Promise<void> {
  return new Promise((done) => setTimeout(done, ms));
}

function parseRetryDelayMs(body: string): number {
  const match = body.match(/"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/);
  return match ? Math.ceil(Number(match[1]) * 1000) + 1500 : 30_000;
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

function splitBatchPcm(rawPcm: Buffer, texts: string[]): Buffer[] | null {
  const trimmed = trimSilenceFrames(rawPcm, 350, 2);
  if (texts.length === 1) {
    return trimmed.length / BYTES_PER_SEC >= 0.35 ? [trimmed] : null;
  }
  const totalFrames = Math.floor(trimmed.length / FRAME_BYTES);
  const runs: { start: number; end: number; len: number }[] = [];
  let runStart = -1;
  for (let f = 0; f < totalFrames; f += 1) {
    if (frameRms(trimmed, f) < 400) {
      if (runStart === -1) runStart = f;
    } else if (runStart !== -1) {
      if (f - runStart >= 14) {
        runs.push({ start: runStart, end: f, len: f - runStart });
      }
      runStart = -1;
    }
  }
  const need = texts.length - 1;
  if (runs.length < need) return null;

  const chosen = [...runs].sort((a, b) => b.len - a.len).slice(0, need);
  if (chosen[chosen.length - 1].len < 22) return null;
  chosen.sort((a, b) => a.start - b.start);

  const segments: Buffer[] = [];
  let prevByte = 0;
  for (const run of chosen) {
    const midByte = Math.floor((run.start + run.end) / 2) * FRAME_BYTES;
    segments.push(trimSilenceFrames(trimmed.subarray(prevByte, midByte), 350, 3));
    prevByte = midByte;
  }
  segments.push(trimSilenceFrames(trimmed.subarray(prevByte), 350, 3));

  for (let i = 0; i < texts.length; i += 1) {
    const durSec = segments[i].length / BYTES_PER_SEC;
    const maxDur = Math.max(4.5, texts[i].length * 0.24 + 2.2);
    if (durSec < 0.35 || durSec > maxDur) return null;
  }
  return segments;
}

type BatchFetchResult =
  | { status: "ok"; pcm: Buffer }
  | { status: "quota" }
  | { status: "error"; message: string };

async function fetchGeminiBatch(
  texts: string[],
  apiKey: string,
  voiceName: string,
): Promise<BatchFetchResult> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`;
  const promptText = texts.length === 1 ? texts[0] : texts.join("\n\n...\n\n");

  for (let attempt = 1; attempt <= 4; attempt += 1) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName } },
          },
        },
      }),
    });
    if (res.status === 429 || res.status >= 500) {
      const body = await res.text();
      if (/PerDay|per day/i.test(body)) {
        return { status: "quota" };
      }
      const waitMs = parseRetryDelayMs(body);
      console.log(`Gemini TTS ${res.status}, menunggu ${Math.round(waitMs / 1000)} dtk (percobaan ${attempt})...`);
      await sleep(waitMs);
      continue;
    }
    if (!res.ok) {
      return { status: "error", message: `Gemini TTS HTTP ${res.status}` };
    }
    const json = (await res.json()) as {
      candidates?: { content?: { parts?: { inlineData?: { data?: string } }[] } }[];
    };
    const b64 = json.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!b64) {
      await sleep(3000);
      continue;
    }
    return { status: "ok", pcm: Buffer.from(b64, "base64") };
  }
  return { status: "error", message: "Gemini TTS gagal setelah beberapa percobaan" };
}

async function processGeminiBatch(
  batch: [string, string][],
  geminiDir: string,
  apiKey: string,
  voiceName: string,
): Promise<"ok" | "quota"> {
  const result = await fetchGeminiBatch(
    batch.map(([, text]) => text),
    apiKey,
    voiceName,
  );
  if (result.status === "quota") return "quota";

  if (result.status === "ok") {
    const parts = splitBatchPcm(
      result.pcm,
      batch.map(([, text]) => text),
    );
    if (parts) {
      for (let i = 0; i < batch.length; i += 1) {
        const [slug] = batch[i];
        writeFileSync(join(geminiDir, `${slug}.wav`), pcmToWav(parts[i]));
      }
      console.log(`Batch ${batch.length} klip Gemini (${voiceName}) tersimpan.`);
      return "ok";
    }
  } else {
    console.warn(`Peringatan Gemini batch (${batch.length}): ${result.message}`);
  }

  if (batch.length > 1) {
    const mid = Math.ceil(batch.length / 2);
    console.log(`Membelah batch ${batch.length} menjadi ${mid} + ${batch.length - mid}...`);
    await sleep(REQUEST_GAP_MS);
    const left = await processGeminiBatch(batch.slice(0, mid), geminiDir, apiKey, voiceName);
    if (left === "quota") return "quota";
    await sleep(REQUEST_GAP_MS);
    return processGeminiBatch(batch.slice(mid), geminiDir, apiKey, voiceName);
  }

  if (result.status === "ok") {
    const [slug] = batch[0];
    writeFileSync(join(geminiDir, `${slug}.wav`), pcmToWav(result.pcm));
    console.log(`Klip tunggal ${slug} Gemini (${voiceName}) tersimpan.`);
  }
  return "ok";
}

async function fetchFallbackTts(text: string): Promise<Buffer> {
  const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=id&q=${encodeURIComponent(text)}`;
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) {
    throw new Error(`Fallback TTS HTTP ${res.status} for "${text}"`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.byteLength <= 1000) {
    throw new Error(`Fallback TTS too small (${buf.byteLength} bytes)`);
  }
  return buf;
}

async function toRawPcm(filePath: string): Promise<Buffer> {
  const { stdout } = await execFileAsync(
    "ffmpeg",
    ["-v", "error", "-i", filePath, "-f", "s16le", "-acodec", "pcm_s16le", "-ar", String(SAMPLE_RATE), "-ac", "1", "-"],
    { encoding: "buffer", maxBuffer: 16 * 1024 * 1024 },
  );
  return stdout as Buffer;
}

async function main() {
  const noGemini = process.argv.includes("--no-gemini");
  const localEnv = loadDotEnv();
  const geminiKey = noGemini
    ? ""
    : process.env.GEMINI_API_KEY?.trim() || localEnv.GEMINI_API_KEY?.trim() || "";
  const voiceName =
    process.env.GEMINI_TTS_VOICE?.trim() || localEnv.GEMINI_TTS_VOICE?.trim() || "Aoede";
  const elevenDir = join(CACHE_ROOT, "elevenlabs");
  const geminiDir = join(CACHE_ROOT, "gemini");
  const fallbackDir = join(CACHE_ROOT, "fallback");

  mkdirSync(elevenDir, { recursive: true });
  mkdirSync(geminiDir, { recursive: true });
  mkdirSync(fallbackDir, { recursive: true });
  mkdirSync(OUT_DIR, { recursive: true });

  if (geminiKey) {
    const uncached = VOICE_ENTRIES.filter(
      ([slug]) =>
        !isValidFile(join(elevenDir, `${slug}.wav`)) &&
        !isValidFile(join(geminiDir, `${slug}.wav`)),
    );
    for (let i = 0; i < uncached.length; i += BATCH_SIZE) {
      const batch = uncached.slice(i, i + BATCH_SIZE);
      const status = await processGeminiBatch(batch, geminiDir, geminiKey, voiceName);
      if (status === "quota") {
        console.warn("Kuota harian Gemini TTS habis; sisa klip memakai fallback sementara.");
        break;
      }
      if (i + BATCH_SIZE < uncached.length) {
        await sleep(REQUEST_GAP_MS);
      }
    }
  }

  const pcmParts: Buffer[] = [];
  const cueMap: Record<string, [number, number]> = {};
  const gapBuf = Buffer.alloc(GAP_BYTES);
  let cursorBytes = 0;
  let elevenCount = 0;
  let geminiCount = 0;
  let fallbackCount = 0;

  for (const [slug, text] of VOICE_ENTRIES) {
    const elevenPath = join(elevenDir, `${slug}.wav`);
    const geminiPath = join(geminiDir, `${slug}.wav`);
    const fallbackPath = join(fallbackDir, `${slug}.mp3`);
    let sourcePath: string;
    if (isValidFile(elevenPath)) {
      sourcePath = elevenPath;
      elevenCount += 1;
    } else if (isValidFile(geminiPath)) {
      sourcePath = geminiPath;
      geminiCount += 1;
    } else {
      if (!isValidFile(fallbackPath)) {
        writeFileSync(fallbackPath, await fetchFallbackTts(text));
      }
      sourcePath = fallbackPath;
      fallbackCount += 1;
    }

    const pcm = await toRawPcm(sourcePath);
    const startSec = Number((cursorBytes / BYTES_PER_SEC).toFixed(3));
    const durSec = Number((pcm.length / BYTES_PER_SEC).toFixed(3));
    cueMap[slug] = [startSec, durSec];
    pcmParts.push(pcm, gapBuf);
    cursorBytes += pcm.length + gapBuf.length;
  }

  const spritePcmPath = join(CACHE_ROOT, "sprite.pcm");
  writeFileSync(spritePcmPath, Buffer.concat(pcmParts));

  const outMp3 = join(OUT_DIR, `${TARGET_SPRITE_ID}.mp3`);
  const outJson = join(OUT_DIR, `${TARGET_SPRITE_ID}.json`);

  await execFileAsync("ffmpeg", [
    "-v",
    "error",
    "-f",
    "s16le",
    "-ar",
    String(SAMPLE_RATE),
    "-ac",
    "1",
    "-i",
    spritePcmPath,
    "-c:a",
    "libmp3lame",
    "-b:a",
    "32k",
    "-y",
    outMp3,
  ]);

  writeFileSync(outJson, JSON.stringify(cueMap));
  const bytes = statSync(outMp3).size;
  console.log(
    `Built audio sprite: ${elevenCount}/${VOICE_ENTRIES.length} ElevenLabs, ${geminiCount}/${VOICE_ENTRIES.length} Gemini (${voiceName}), ${fallbackCount}/${VOICE_ENTRIES.length} fallback -> ${outMp3} (${bytes} bytes)`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
