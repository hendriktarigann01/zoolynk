/**
 * Purpose: Pick the next mission (PRD §5) and build level-sized answer choices.
 * Caller: MissionPanel, play page, tests.
 * Dependencies: ./types
 * Main Exports: isMissionEligible, selectMission, buildChoices.
 * Side Effects: none.
 */

import type { Animal, Level, Mission } from "./types";

export interface SelectOptions {
  level: Level;
  favorites: Record<string, number>;
  lastMissionId?: string;
  rng?: () => number;
}

export function isMissionEligible(mission: Mission, animal: Animal): boolean {
  return mission.requires.every((kind) => animal.assets.includes(kind));
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function selectMission(
  candidates: Mission[],
  options: SelectOptions,
): Mission | null {
  const rng = options.rng ?? Math.random;
  const pool = candidates.filter((mission) => mission.level <= options.level);
  if (pool.length === 0) return null;

  const varied =
    pool.length > 1 && options.lastMissionId
      ? pool.filter((mission) => mission.id !== options.lastMissionId)
      : pool;
  const list = varied.length > 0 ? varied : pool;

  const weights = list.map((mission) => {
    const hits = options.favorites[mission.animalId] ?? 0;
    return 1 + Math.min(hits, 3);
  });
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let roll = rng() * total;

  for (let i = 0; i < list.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) return list[i];
  }
  return list[list.length - 1];
}

export function buildChoices(mission: Mission, level: Level, rng = Math.random): string[] {
  const wanted = level === 1 ? 2 : level === 2 ? 3 : 4;
  const distractors = mission.options.filter((option) => option !== mission.answer);
  const picked = shuffle(distractors, rng).slice(0, Math.max(0, wanted - 1));
  return shuffle([mission.answer, ...picked], rng);
}
