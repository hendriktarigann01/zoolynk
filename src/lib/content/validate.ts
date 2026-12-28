/**
 * Purpose: Pure content validation rules (PRD §8) — verified facts, sources, mission options.
 * Caller: scripts/validate-content.mts, tests/validate-content.test.ts.
 * Dependencies: ../game/types
 * Main Exports: validateContent, requiredOptionsForLevel, ValidationResult.
 * Side Effects: none.
 */

import type { Animal, Level, Region } from "../game/types";

export interface ValidationResult {
  errors: string[];
  warnings: string[];
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function requiredOptionsForLevel(level: Level): number {
  if (level === 1) return 2;
  if (level === 2) return 3;
  return 4;
}

export function validateContent(
  regions: Region[],
  animalsByRegion: Record<string, Animal[]>,
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  for (const region of regions) {
    const animals = animalsByRegion[region.id] ?? [];
    for (const animal of animals) {
      for (const fact of animal.facts) {
        if (fact.status !== "verified") {
          errors.push(`${animal.id}/${fact.id}: unverified fact must not ship (PRD §8)`);
          continue;
        }
        if (!fact.text.trim()) {
          errors.push(`${animal.id}/${fact.id}: verified fact missing text`);
        }
        if (!fact.sourceUrl.startsWith("https://")) {
          errors.push(`${animal.id}/${fact.id}: sourceUrl must be https://`);
        }
        if (!ISO_DATE_RE.test(fact.checkedAt)) {
          errors.push(`${animal.id}/${fact.id}: checkedAt must be YYYY-MM-DD`);
        }
      }

      const verifiedFacts = animal.facts.filter((fact) => fact.status === "verified");
      if (animal.status === "published" && verifiedFacts.length === 0) {
        errors.push(`${animal.id}: published animal must have at least 1 verified fact`);
      }

      if (animal.status === "published") {
        const story = animal.story ?? [];
        if (story.length < 2) {
          errors.push(`${animal.id}: published animal must have at least 2 story beats`);
        }
        for (const beat of story) {
          if (!beat.title.trim() || !beat.text.trim()) {
            errors.push(`${animal.id}/${beat.id}: story beat missing title or text`);
          }
        }
        const eligibleMissions = animal.missions.filter((m) =>
          m.requires.every((kind) => animal.assets.includes(kind)),
        );
        if (eligibleMissions.length < 2) {
          errors.push(`${animal.id}: published animal must have at least 2 playable missions`);
        }
      }

      for (const mission of animal.missions) {
        if (!mission.options.includes(mission.answer)) {
          errors.push(`${animal.id}/${mission.id}: answer not among options`);
        }
        if (new Set(mission.options).size !== mission.options.length) {
          errors.push(`${animal.id}/${mission.id}: duplicate options`);
        }
        const minOptions = Math.max(2, requiredOptionsForLevel(mission.level));
        if (mission.options.length < minOptions) {
          errors.push(
            `${animal.id}/${mission.id}: needs at least ${minOptions} options for level ${mission.level}`,
          );
        }
      }
    }
  }

  return { errors, warnings };
}
