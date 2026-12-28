/**
 * Purpose: Export pure spoken Indonesian lines for all ElevenLabs batches into docs/ for direct copy-paste.
 * Caller: npm run voice:export
 * Dependencies: node:fs, node:path, ../src/lib/content/voice-manifest
 * Main Exports: none.
 * Side Effects: writes docs/voice-script-*.md.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  getVoiceEntriesForBatch,
  type VoiceBatchId,
} from "../src/lib/content/voice-manifest.ts";

const TARGETS: Record<VoiceBatchId, string> = {
  "terumbu-karang": "docs/voice-script-elevenlabs.md",
  "terumbu-karang-batch2": "docs/voice-script-terumbu-batch2.md",
  "hutan-tropis-asia": "docs/voice-script-hutan-tropis.md",
  "sungai-danau-rawa": "docs/voice-script-sungai-rawa.md",
};

function exportBatch(batchId: VoiceBatchId) {
  const entries = getVoiceEntriesForBatch(batchId);
  const totalChars = entries.reduce((sum, [, text]) => sum + text.length, 0);
  const body = entries.map(([, text]) => text).join("\n\n...\n\n");
  const outPath = resolve(TARGETS[batchId]);

  mkdirSync(resolve("docs"), { recursive: true });
  writeFileSync(outPath, body + "\n");
  console.log(
    `Exported ${batchId}: ${entries.length} pure lines (${totalChars} chars) -> ${TARGETS[batchId]}`,
  );
}

function main() {
  const regionArg = process.argv.find((arg) => arg.startsWith("--region="));
  const requested = regionArg?.split("=")[1] as VoiceBatchId | undefined;
  if (requested && requested in TARGETS) {
    exportBatch(requested);
    return;
  }
  for (const batchId of Object.keys(TARGETS) as VoiceBatchId[]) {
    exportBatch(batchId);
  }
}

main();
