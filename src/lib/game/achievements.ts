/**
 * Purpose: Pure deterministic achievement badges, memory time targets, and daily mini-goal evaluation for kids.
 * Caller: PlayClient, HomeClient, KoleksiClient, ParentClient, MemoryMatchModal, tests.
 * Dependencies: ./types
 * Main Exports: DAILY_GOAL_TARGET, memoryTimeTargetForAge, localDateKey, getDailyGoal, BADGE_DEFINITIONS, evaluateBadges, detectNewlyEarnedBadges
 * Side Effects: none.
 */

import type { CollectionEntry, MemoryStats } from "./types";

export const DAILY_GOAL_TARGET = 3;

export type BadgeIconKind =
  | "sparkles"
  | "waves"
  | "trees"
  | "droplets"
  | "compass"
  | "award"
  | "crown"
  | "stopwatch";

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  icon: BadgeIconKind;
  tone: "sea" | "coral" | "sun" | "mint";
  regionId?: string;
  target: number;
  kind: "total" | "region" | "three-worlds" | "memory";
}

export function memoryTimeTargetForAge(age: number): number {
  if (age <= 4) return 25;
  if (age <= 6) return 35;
  return 50;
}

export interface BadgeStatus extends BadgeDefinition {
  progress: number;
  earned: boolean;
}

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: "first-step",
    title: "Langkah Pertama",
    description: "Temukan satwa pertamamu di dunia 3D",
    icon: "sparkles",
    tone: "sun",
    target: 1,
    kind: "total",
  },
  {
    id: "three-worlds",
    title: "Penjelajah 3 Dunia",
    description: "Temukan minimal 1 satwa di ketiga bioma",
    icon: "compass",
    tone: "mint",
    target: 3,
    kind: "three-worlds",
  },
  {
    id: "master-30",
    title: "Master Zoolynk",
    description: "Kumpulkan 30 kartu satwa Nusantara & dunia",
    icon: "crown",
    tone: "sun",
    target: 30,
    kind: "total",
  },
  {
    id: "reef-5",
    title: "Sahabat Karang",
    description: "Kumpulkan 5 satwa Terumbu Karang",
    icon: "waves",
    tone: "sea",
    regionId: "terumbu-karang",
    target: 5,
    kind: "region",
  },
  {
    id: "reef-10",
    title: "Penyelam Handal",
    description: "Kumpulkan 10 satwa Terumbu Karang",
    icon: "waves",
    tone: "sea",
    regionId: "terumbu-karang",
    target: 10,
    kind: "region",
  },
  {
    id: "reef-20",
    title: "Penjaga Terumbu",
    description: "Lengkapi seluruh 20 satwa Terumbu Karang",
    icon: "award",
    tone: "sea",
    regionId: "terumbu-karang",
    target: 20,
    kind: "region",
  },
  {
    id: "forest-5",
    title: "Pencari Jejak",
    description: "Kumpulkan 5 satwa Hutan Tropis",
    icon: "trees",
    tone: "mint",
    regionId: "hutan-tropis-asia",
    target: 5,
    kind: "region",
  },
  {
    id: "forest-10",
    title: "Sahabat Rimba",
    description: "Kumpulkan 10 satwa Hutan Tropis",
    icon: "trees",
    tone: "mint",
    regionId: "hutan-tropis-asia",
    target: 10,
    kind: "region",
  },
  {
    id: "forest-20",
    title: "Penjaga Hutan",
    description: "Lengkapi seluruh 20 satwa Hutan Tropis",
    icon: "award",
    tone: "mint",
    regionId: "hutan-tropis-asia",
    target: 20,
    kind: "region",
  },
  {
    id: "river-5",
    title: "Pelaut Cilik",
    description: "Kumpulkan 5 satwa Sungai & Rawa",
    icon: "droplets",
    tone: "coral",
    regionId: "sungai-danau-rawa",
    target: 5,
    kind: "region",
  },
  {
    id: "river-10",
    title: "Sahabat Rawa",
    description: "Kumpulkan 10 satwa Sungai & Rawa",
    icon: "droplets",
    tone: "coral",
    regionId: "sungai-danau-rawa",
    target: 10,
    kind: "region",
  },
  {
    id: "river-20",
    title: "Penjaga Sungai",
    description: "Lengkapi seluruh 20 satwa Sungai & Rawa",
    icon: "award",
    tone: "coral",
    regionId: "sungai-danau-rawa",
    target: 20,
    kind: "region",
  },
  {
    id: "memory-master",
    title: "Jago Memori",
    description: "Menangkan Memori Kartu Satwa sebelum waktu habis",
    icon: "stopwatch",
    tone: "sun",
    target: 1,
    kind: "memory",
  },
];

export function localDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getDailyGoal(
  collection: Record<string, CollectionEntry>,
  todayKey = localDateKey(),
): { doneToday: number; target: number; completed: boolean } {
  let doneToday = 0;
  for (const entry of Object.values(collection)) {
    const parsed = new Date(entry.completedAt);
    if (!Number.isNaN(parsed.getTime()) && localDateKey(parsed) === todayKey) {
      doneToday += 1;
    }
  }
  return {
    doneToday,
    target: DAILY_GOAL_TARGET,
    completed: doneToday >= DAILY_GOAL_TARGET,
  };
}

export function evaluateBadges(
  collection: Record<string, CollectionEntry>,
  memoryStats?: MemoryStats,
): BadgeStatus[] {
  const entries = Object.values(collection);
  const totalCount = entries.length;
  const byRegion: Record<string, number> = {};
  for (const entry of entries) {
    byRegion[entry.regionId] = (byRegion[entry.regionId] ?? 0) + 1;
  }
  const worldPresence = ["terumbu-karang", "hutan-tropis-asia", "sungai-danau-rawa"].filter(
    (id) => (byRegion[id] ?? 0) > 0,
  ).length;
  const memoryFastWins = memoryStats?.fastWin ? 1 : 0;

  return BADGE_DEFINITIONS.map((def) => {
    const rawProgress =
      def.kind === "total"
        ? totalCount
        : def.kind === "three-worlds"
          ? worldPresence
          : def.kind === "memory"
            ? memoryFastWins
            : (byRegion[def.regionId ?? ""] ?? 0);
    const progress = Math.min(def.target, rawProgress);
    return {
      ...def,
      progress,
      earned: rawProgress >= def.target,
    };
  });
}

export function detectNewlyEarnedBadges(
  prevCollection: Record<string, CollectionEntry>,
  nextCollection: Record<string, CollectionEntry>,
  prevMemoryStats?: MemoryStats,
  nextMemoryStats?: MemoryStats,
): BadgeStatus[] {
  const prevEarned = new Set(
    evaluateBadges(prevCollection, prevMemoryStats)
      .filter((b) => b.earned)
      .map((b) => b.id),
  );
  return evaluateBadges(nextCollection, nextMemoryStats).filter(
    (b) => b.earned && !prevEarned.has(b.id),
  );
}
