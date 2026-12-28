/**
 * Purpose: Pick the next animal and mission (PRD §5) and build level-sized answer choices.
 * Caller: MissionPanel, PlayClient, tests.
 * Dependencies: ./types
 * Main Exports: isMissionEligible, selectMission, buildChoices, selectEpisodeMissions.
 * Side Effects: none.
 */

import { MINI_GAME_TYPES, type Animal, type Level, type Mission, type Skill } from "./types";

export interface SelectOptions {
  level: Level;
  levelForSkill?: (skill: Skill) => Level;
  favorites: Record<string, number>;
  favoriteMissionTypes?: Record<string, number>;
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
  const pool = candidates.filter((mission) => {
    const limit = options.levelForSkill ? options.levelForSkill(mission.skill) : options.level;
    return mission.level <= limit;
  });
  if (pool.length === 0) return null;

  const varied =
    pool.length > 1 && options.lastMissionId
      ? pool.filter((mission) => mission.id !== options.lastMissionId)
      : pool;
  const list = varied.length > 0 ? varied : pool;

  const weights = list.map((mission) => {
    const hits =
      (options.favoriteMissionTypes?.[mission.type] ?? 0) +
      (options.favorites[mission.animalId] ?? 0);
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

export function selectEpisodeMissions(
  candidates: Mission[],
  age: number,
  options: SelectOptions,
): Mission[] {
  const targetCount = Math.min(age <= 4 ? 2 : 3, candidates.length);
  if (targetCount === 0) return [];

  const chosen: Mission[] = [];
  const usedIds = new Set<string>();

  const miniGame = candidates.find((m) => MINI_GAME_TYPES.has(m.type));
  if (miniGame && targetCount >= 2) {
    chosen.push(miniGame);
    usedIds.add(miniGame.id);
  }

  while (chosen.length < targetCount) {
    const remaining = candidates.filter((m) => !usedIds.has(m.id));
    if (remaining.length === 0) break;
    const picked = selectMission(remaining, options) ?? remaining[0];
    chosen.push(picked);
    usedIds.add(picked.id);
  }

  return chosen;
}

export function buildChoices(mission: Mission, level: Level, rng = Math.random): string[] {
  const wanted = level === 1 ? 2 : level === 2 ? 3 : 4;
  const distractors = mission.options.filter((option) => option !== mission.answer);
  const picked = shuffle(distractors, rng).slice(0, Math.max(0, wanted - 1));
  return shuffle([mission.answer, ...picked], rng);
}

export function pickDeterministicSlot(seed: string, slotCount: number): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % slotCount;
}
