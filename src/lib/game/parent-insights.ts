/**
 * Purpose: Pure learning insights builder for Parent Area — biome interest, skill bars, badges, and home conversation starters.
 * Caller: ParentClient, tests.
 * Dependencies: ./achievements, ./types
 * Main Exports: buildParentInsights, ParentInsights
 * Side Effects: none.
 */

import { evaluateBadges, getDailyGoal } from "./achievements";
import type { Animal, ProfileState, Region, Skill } from "./types";

export interface BiomeStat {
  id: string;
  name: string;
  collected: number;
  total: number;
  pct: number;
  visits: number;
}

export interface SkillRow {
  skill: Skill;
  label: string;
  level: number;
  pct: number;
  streakSuccess: number;
  practiced: number;
}

export interface ParentInsights {
  biomeStats: BiomeStat[];
  favoriteBiome: BiomeStat | null;
  skillRows: SkillRow[];
  strongestSkill: SkillRow;
  growthSkill: SkillRow;
  hasPracticedData: boolean;
  startingLevel: number;
  badgesEarned: number;
  badgesTotal: number;
  dailyGoal: { doneToday: number; target: number; completed: boolean };
  conversationStarters: string[];
}

const SKILL_NAMES: Record<Skill, string> = {
  search: "Mencari",
  hearing: "Mendengar",
  matching: "Mencocokkan",
  recognizing: "Mengenali",
  observing: "Mengamati",
};

export function buildParentInsights(
  profile: ProfileState,
  regions: Region[],
  animalsByRegion: Record<string, Animal[]>,
): ParentInsights {
  const collection = profile.collection ?? {};
  const animalLookup = new Map<string, Animal>();
  for (const list of Object.values(animalsByRegion)) {
    for (const animal of list) {
      animalLookup.set(animal.id, animal);
    }
  }

  const biomeStats: BiomeStat[] = regions.map((region) => {
    const regionAnimals = animalsByRegion[region.id] ?? [];
    const collected = regionAnimals.filter((a) => Boolean(collection[a.id])).length;
    const total = Math.max(1, regionAnimals.length);
    return {
      id: region.id,
      name: region.name,
      collected,
      total: regionAnimals.length,
      pct: Math.round((collected / total) * 100),
      visits: profile.favorites.regions?.[region.id] ?? 0,
    };
  });

  const favoriteBiome =
    biomeStats
      .filter((b) => b.collected > 0 || b.visits > 0)
      .sort((a, b) => b.collected - a.collected || b.visits - a.visits)[0] ?? null;

  const skillRows: SkillRow[] = (Object.keys(SKILL_NAMES) as Skill[]).map((skill) => {
    const state = profile.skills[skill];
    const level = state?.level ?? profile.level;
    const streakSuccess = state?.streakSuccess ?? 0;
    const practiced = state?.practiced ?? streakSuccess;
    // Start bar at 0% until the child actually practices this skill
    const pct =
      practiced === 0
        ? 0
        : Math.min(100, Math.round(Math.min(6, practiced) * 12 + ((level - 1) / 2) * 28));
    return {
      skill,
      label: SKILL_NAMES[skill],
      level,
      pct,
      streakSuccess,
      practiced,
    };
  });

  const sortedSkills = [...skillRows].sort(
    (a, b) =>
      b.practiced - a.practiced || b.level - a.level || b.streakSuccess - a.streakSuccess,
  );
  const strongestSkill = sortedSkills[0];
  const growthSkill = sortedSkills[sortedSkills.length - 1];
  const hasPracticedData = skillRows.some((row) => row.practiced > 0);

  const badges = evaluateBadges(collection, profile.memoryStats);
  const badgesEarned = badges.filter((b) => b.earned).length;
  const dailyGoal = getDailyGoal(collection);

  const recentEntries = Object.values(collection)
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
    .slice(0, 3);

  const conversationStarters: string[] = [];
  for (const entry of recentEntries) {
    const animal = animalLookup.get(entry.animalId);
    if (!animal) continue;
    const fact = animal.facts.find((f) => f.status === "verified")?.text ?? animal.tagline;
    conversationStarters.push(
      `Tanya ${profile.nickname} tentang ${animal.name}: "${fact}"`,
    );
  }

  if (favoriteBiome && conversationStarters.length < 3) {
    conversationStarters.push(
      `${profile.nickname} tampak tertarik dengan ${favoriteBiome.name} (${favoriteBiome.collected}/${favoriteBiome.total} satwa). Ajak tebak-tebakan hewan favoritnya di sana!`,
    );
  }

  if (conversationStarters.length === 0) {
    conversationStarters.push(
      `Ajak ${profile.nickname} memilih satu bioma (Terumbu Karang, Hutan Tropis, atau Sungai & Rawa) dan temukan satwa pertamanya hari ini.`,
      `Setelah mengamati hewan, tanyakan warna, ukuran, dan makanannya agar kemampuan observasi makin terlatih.`,
    );
  }

  return {
    biomeStats,
    favoriteBiome,
    skillRows,
    strongestSkill,
    growthSkill,
    hasPracticedData,
    startingLevel: profile.level,
    badgesEarned,
    badgesTotal: badges.length,
    dailyGoal,
    conversationStarters: conversationStarters.slice(0, 3),
  };
}
