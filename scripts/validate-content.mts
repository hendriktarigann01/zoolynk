/**
 * Purpose: Validate content before shipping — facts must be verified with source (PRD §8).
 * Caller: npm run validate:content
 * Dependencies: ../src/lib/content/validate, ../src/lib/content/regions/terumbu-karang
 * Main Exports: none.
 * Side Effects: exits non-zero when content is invalid.
 */

import { validateContent } from "../src/lib/content/validate.ts";
import { REGION_HUTAN, REGION_HUTAN_ANIMALS } from "../src/lib/content/regions/hutan-tropis-asia.ts";
import { REGION_SUNGAI, REGION_SUNGAI_ANIMALS } from "../src/lib/content/regions/sungai-danau-rawa.ts";
import { REGION_TERUMBU, REGION_TERUMBU_ANIMALS } from "../src/lib/content/regions/terumbu-karang.ts";

const regions = [REGION_TERUMBU, REGION_HUTAN, REGION_SUNGAI];
const animalsByRegion = {
  [REGION_TERUMBU.id]: REGION_TERUMBU_ANIMALS,
  [REGION_HUTAN.id]: REGION_HUTAN_ANIMALS,
  [REGION_SUNGAI.id]: REGION_SUNGAI_ANIMALS,
};

const { errors, warnings } = validateContent(regions, animalsByRegion);

if (warnings.length > 0) {
  console.warn("Peringatan:\n" + warnings.map((line) => `- ${line}`).join("\n"));
}

if (errors.length > 0) {
  console.error("Konten tidak valid:\n" + errors.map((line) => `- ${line}`).join("\n"));
  process.exit(1);
}

const totalAnimals = Object.values(animalsByRegion).reduce((sum, list) => sum + list.length, 0);
console.log(`Konten valid: ${totalAnimals} hewan di ${regions.length} wilayah diperiksa.`);
