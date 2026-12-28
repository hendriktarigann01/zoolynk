/**
 * Purpose: Voice manifest for all regions and ElevenLabs batch exports (pure Indonesian lines + slug lookup).
 * Caller: useSpeech, export-voice-script, parse-elevenlabs, build-voice-assets
 * Dependencies: ./regions/terumbu-karang, ./regions/hutan-tropis-asia, ./regions/sungai-danau-rawa, ../game/types
 * Main Exports: VOICE_BLOCKS, VOICE_ENTRIES, VOICE_TEXTS, getVoiceBlocksForBatch, getVoiceEntriesForBatch, normalizeSpeechKey, resolveVoiceSlug
 * Side Effects: none.
 */

import { MINI_GAME_TYPES, type Animal } from "../game/types.ts";
import { REGION_HUTAN_ANIMALS } from "./regions/hutan-tropis-asia.ts";
import { REGION_SUNGAI_ANIMALS } from "./regions/sungai-danau-rawa.ts";
import { REGION_TERUMBU_ANIMALS } from "./regions/terumbu-karang.ts";

export interface VoiceBlock {
  blockId: string;
  title: string;
  entries: [string, string][];
}

export type VoiceBatchId =
  | "terumbu-karang"
  | "terumbu-karang-batch2"
  | "hutan-tropis-asia"
  | "sungai-danau-rawa";

export function normalizeSpeechKey(text: string): string {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}

function animalVoiceBlocks(animals: Animal[], startNumber = 1): VoiceBlock[] {
  return animals.map((animal, index) => {
    const entries: [string, string][] = (animal.story ?? []).map((beat, beatIdx) => [
      `${animal.id}-s${beatIdx + 1}`,
      beat.text,
    ]);
    const quizzes = animal.missions.filter((mission) => !MINI_GAME_TYPES.has(mission.type));
    quizzes.forEach((quiz, quizIdx) => {
      entries.push([`${animal.id}-q${quizIdx + 1}`, quiz.prompt]);
    });
    return {
      blockId: `${String(index + startNumber).padStart(2, "0")}-${animal.id}`,
      title: animal.name,
      entries,
    };
  });
}

const uiBlock: VoiceBlock = {
  blockId: "00-ui",
  title: "UI & Umpan Balik Umum",
  entries: [
    ["ui-pick-age", "Pilih umurmu"],
    ["ui-explore-reef", "Ayo jelajahi terumbu karang!"],
    ["ui-correct", "Benar!"],
    ["ui-retry", "Coba sekali lagi."],
    ["ui-card-unlocked", "Hebat, kartu baru terbuka!"],
  ],
};

const terumbuBatch1Blocks: VoiceBlock[] = [
  uiBlock,
  ...animalVoiceBlocks(REGION_TERUMBU_ANIMALS.slice(0, 10), 1),
];

const terumbuBatch2Blocks: VoiceBlock[] = animalVoiceBlocks(
  REGION_TERUMBU_ANIMALS.slice(10),
  11,
);

const hutanBlocks: VoiceBlock[] = [
  {
    blockId: "00-ui-hutan",
    title: "UI Hutan Tropis",
    entries: [["ui-explore-hutan", "Ayo jelajahi hutan tropis Indonesia!"]],
  },
  ...animalVoiceBlocks(REGION_HUTAN_ANIMALS, 1),
];

const sungaiBlocks: VoiceBlock[] = [
  {
    blockId: "00-ui-sungai",
    title: "UI Sungai & Rawa",
    entries: [["ui-explore-sungai", "Ayo jelajahi sungai dan rawa!"]],
  },
  ...animalVoiceBlocks(REGION_SUNGAI_ANIMALS, 1),
];

const BATCH_BLOCKS: Record<VoiceBatchId, VoiceBlock[]> = {
  "terumbu-karang": terumbuBatch1Blocks,
  "terumbu-karang-batch2": terumbuBatch2Blocks,
  "hutan-tropis-asia": hutanBlocks,
  "sungai-danau-rawa": sungaiBlocks,
};

export function getVoiceBlocksForBatch(batchId: VoiceBatchId): VoiceBlock[] {
  return BATCH_BLOCKS[batchId];
}

export function getVoiceEntriesForBatch(batchId: VoiceBatchId): [string, string][] {
  return BATCH_BLOCKS[batchId].flatMap((block) => block.entries);
}

export const VOICE_BLOCKS: VoiceBlock[] = terumbuBatch1Blocks;
export const VOICE_ENTRIES: [string, string][] = getVoiceEntriesForBatch("terumbu-karang");
export const VOICE_TEXTS: Record<string, string> = Object.fromEntries(VOICE_ENTRIES);

const REGION_MAPS: Record<string, Map<string, string>> = {
  "terumbu-karang": new Map(
    [...getVoiceEntriesForBatch("terumbu-karang"), ...getVoiceEntriesForBatch("terumbu-karang-batch2")].map(
      ([slug, text]) => [normalizeSpeechKey(text), slug],
    ),
  ),
  "hutan-tropis-asia": new Map(
    getVoiceEntriesForBatch("hutan-tropis-asia").map(([slug, text]) => [
      normalizeSpeechKey(text),
      slug,
    ]),
  ),
  "sungai-danau-rawa": new Map(
    getVoiceEntriesForBatch("sungai-danau-rawa").map(([slug, text]) => [
      normalizeSpeechKey(text),
      slug,
    ]),
  ),
};

const GLOBAL_TEXT_TO_SLUG = new Map<string, string>(
  Object.values(BATCH_BLOCKS)
    .flat()
    .flatMap((block) => block.entries)
    .map(([slug, text]) => [normalizeSpeechKey(text), slug]),
);

export function resolveVoiceSlug(text: string, regionId?: string): string | null {
  const key = normalizeSpeechKey(text);
  if (regionId && REGION_MAPS[regionId]?.has(key)) {
    return REGION_MAPS[regionId].get(key) ?? null;
  }
  return GLOBAL_TEXT_TO_SLUG.get(key) ?? null;
}
