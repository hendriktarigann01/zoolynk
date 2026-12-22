/**
 * Purpose: Validate content before shipping — facts must be verified with source (PRD §8).
 * Caller: npm run validate:content
 * Dependencies: ../src/lib/content/regions/terumbu-karang
 * Main Exports: none.
 * Side Effects: exits non-zero when content is invalid.
 */

import { REGION_TERUMBU_ANIMALS } from "../src/lib/content/regions/terumbu-karang.ts";

const problems: string[] = [];
const warnings: string[] = [];

for (const animal of REGION_TERUMBU_ANIMALS) {
  for (const fact of animal.facts) {
    if (fact.status === "verified" && (!fact.sourceUrl || !fact.checkedAt)) {
      problems.push(`${animal.id}/${fact.id}: verified fact missing sourceUrl or checkedAt`);
    }
    if (!fact.sourceUrl.startsWith("http")) {
      problems.push(`${animal.id}/${fact.id}: sourceUrl is not a URL`);
    }
  }
  const visible = animal.facts.filter((fact) => fact.status === "verified");
  const unverified = animal.facts.filter((fact) => fact.status !== "verified");
  for (const fact of unverified) {
    problems.push(`${animal.id}/${fact.id}: unverified fact must not ship (PRD §8)`);
  }
  if (animal.status === "published" && visible.length === 0) {
    warnings.push(`${animal.id}: tayang tanpa fakta terverifikasi (kartu tanpa fakta)`);
  }
  for (const mission of animal.missions) {
    if (!mission.options.includes(mission.answer)) {
      problems.push(`${animal.id}/${mission.id}: answer not among options`);
    }
    if (mission.options.length < 2) {
      problems.push(`${animal.id}/${mission.id}: fewer than 2 options`);
    }
  }
}

if (problems.length > 0) {
  console.error("Konten tidak valid:\n" + problems.map((line) => `- ${line}`).join("\n"));
  process.exit(1);
}

if (warnings.length > 0) {
  console.warn("Peringatan:\n" + warnings.map((line) => `- ${line}`).join("\n"));
}

console.log(`Konten valid: ${REGION_TERUMBU_ANIMALS.length} hewan diperiksa.`);
