/**
 * Purpose: Check region asset download size (<8 MB) and GLB triangle count (<=10k) (PRD §13).
 * Caller: npm run check:budget
 * Dependencies: node:fs, node:path, ../src/lib/content/budget
 * Main Exports: none.
 * Side Effects: exits non-zero if any region or GLB exceeds budget.
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { evaluateRegionBudget, inspectGlbBuffer, type RegionAssetFile } from "../src/lib/content/budget.ts";

const ASSETS_ROOT = resolve("public/assets");
const ASSET_EXTS = new Set([".glb", ".ogg", ".mp3", ".wav", ".ktx2", ".webp", ".png"]);
const MAX_VOICE_BYTES = 2.5 * 1024 * 1024;

if (!existsSync(ASSETS_ROOT)) {
  console.log("Belum ada folder public/assets; anggaran 0 byte.");
  process.exit(0);
}

const regionDirs = readdirSync(ASSETS_ROOT, { withFileTypes: true }).filter((d) => d.isDirectory());
const allErrors: string[] = [];

for (const dir of regionDirs) {
  if (dir.name === "voice") {
    const voicePath = join(ASSETS_ROOT, "voice");
    for (const entry of readdirSync(voicePath, { withFileTypes: true })) {
      if (!entry.isFile() || extname(entry.name).toLowerCase() !== ".mp3") continue;
      const bytes = statSync(join(voicePath, entry.name)).size;
      console.log(`Narasi suara (voice/${entry.name}): ${bytes} bytes.`);
      if (bytes >= MAX_VOICE_BYTES) {
        allErrors.push(`voice/${entry.name}: ${bytes} bytes exceeds ${MAX_VOICE_BYTES} bytes`);
      }
    }
    continue;
  }
  const regionPath = join(ASSETS_ROOT, dir.name);
  const files: RegionAssetFile[] = [];

  for (const entry of readdirSync(regionPath, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const ext = extname(entry.name).toLowerCase();
    if (!ASSET_EXTS.has(ext)) continue;

    const fullPath = join(regionPath, entry.name);
    const bytes = statSync(fullPath).size;
    if (ext === ".glb") {
      const info = inspectGlbBuffer(readFileSync(fullPath));
      files.push({ path: `${dir.name}/${entry.name}`, bytes: info.bytes, triangles: info.triangles });
      console.log(
        `${dir.name}/${entry.name}: ${info.bytes} bytes, ${info.triangles} tris, anims=[${info.animations.join(", ")}]`,
      );
    } else {
      files.push({ path: `${dir.name}/${entry.name}`, bytes });
    }
  }

  const result = evaluateRegionBudget(files);
  allErrors.push(...result.errors);
  console.log(`Wilayah ${dir.name}: ${result.totalBytes} bytes total.`);
}

if (allErrors.length > 0) {
  console.error("Anggaran aset terlampaui:\n" + allErrors.map((e) => `- ${e}`).join("\n"));
  process.exit(1);
}
