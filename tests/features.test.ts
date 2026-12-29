/**
 * Purpose: Unit tests for achievements, daily goal, animal real-world size comparison, and parent learning insights.
 * Caller: vitest run
 * Dependencies: vitest, ../src/lib/game/achievements, ../src/lib/content/animal-sizes, ../src/lib/content/loader, ../src/lib/game/parent-insights
 * Main Exports: none.
 * Side Effects: none.
 */

import { describe, expect, it } from "vitest";
import {
  ANIMAL_REAL_METERS,
  describeSizeComparison,
  formatSizeLabel,
  getAnimalRealMeters,
} from "../src/lib/content/animal-sizes";
import { loadRegionAnimals, loadRegions } from "../src/lib/content/loader";
import {
  detectNewlyEarnedBadges,
  evaluateBadges,
  getDailyGoal,
  localDateKey,
  memoryTimeTargetForAge,
} from "../src/lib/game/achievements";
import { buildParentInsights } from "../src/lib/game/parent-insights";
import { createProfile } from "../src/lib/game/profiles";
import type { Animal, CollectionEntry } from "../src/lib/game/types";

describe("achievements & daily goal", () => {
  it("computes daily goal count using local date key", () => {
    const today = localDateKey(new Date());
    const yesterdayDate = new Date(Date.now() - 86_400_000);
    const collection: Record<string, CollectionEntry> = {
      "ikan-badut": {
        animalId: "ikan-badut",
        regionId: "terumbu-karang",
        completedAt: new Date().toISOString(),
        attempts: 1,
      },
      "penyu-hijau": {
        animalId: "penyu-hijau",
        regionId: "terumbu-karang",
        completedAt: new Date().toISOString(),
        attempts: 1,
      },
      "harimau-sumatra": {
        animalId: "harimau-sumatra",
        regionId: "hutan-tropis-asia",
        completedAt: new Date().toISOString(),
        attempts: 1,
      },
      komodo: {
        animalId: "komodo",
        regionId: "hutan-tropis-asia",
        completedAt: yesterdayDate.toISOString(),
        attempts: 1,
      },
    };
    const goal = getDailyGoal(collection, today);
    expect(goal.doneToday).toBe(3);
    expect(goal.completed).toBe(true);
  });

  it("detects newly earned first-step and three-worlds badges", () => {
    const prev: Record<string, CollectionEntry> = {
      "ikan-badut": {
        animalId: "ikan-badut",
        regionId: "terumbu-karang",
        completedAt: "2026-12-28T01:00:00Z",
        attempts: 1,
      },
      "harimau-sumatra": {
        animalId: "harimau-sumatra",
        regionId: "hutan-tropis-asia",
        completedAt: "2026-12-28T01:05:00Z",
        attempts: 1,
      },
    };
    const next: Record<string, CollectionEntry> = {
      ...prev,
      "ikan-arwana": {
        animalId: "ikan-arwana",
        regionId: "sungai-danau-rawa",
        completedAt: "2026-12-28T01:10:00Z",
        attempts: 1,
      },
    };
    const newly = detectNewlyEarnedBadges(prev, next);
    expect(newly.map((b) => b.id)).toContain("three-worlds");
    expect(evaluateBadges(next).find((b) => b.id === "first-step")?.earned).toBe(true);
  });

  it("evaluates age-adaptive memory match time target and unlocks memory-master badge", () => {
    expect(memoryTimeTargetForAge(4)).toBe(25);
    expect(memoryTimeTargetForAge(6)).toBe(35);
    expect(memoryTimeTargetForAge(8)).toBe(50);

    expect(evaluateBadges({}, { wins: 1, bestTimeSec: 40, fastWin: false }).find((b) => b.id === "memory-master")?.earned).toBe(false);
    expect(evaluateBadges({}, { wins: 2, bestTimeSec: 19, fastWin: true }).find((b) => b.id === "memory-master")?.earned).toBe(true);
  });
});

describe("animal-sizes", () => {
  it("provides positive realistic meter values for all 60 animals and formats labels cleanly", () => {
    const regions = loadRegions();
    const allAnimals = regions.flatMap((r) => loadRegionAnimals(r.id));
    expect(allAnimals).toHaveLength(60);
    for (const animal of allAnimals) {
      expect(ANIMAL_REAL_METERS[animal.id]).toBeGreaterThan(0);
      expect(getAnimalRealMeters(animal)).toBeGreaterThan(0);
    }
    expect(formatSizeLabel(0.11)).toBe("11 cm");
    expect(formatSizeLabel(2.3)).toBe("2,3 m");
    expect(describeSizeComparison(12, 1.15, "Anak 6 Thn")).toContain("lebih besar");
    expect(describeSizeComparison(0.11, 1.15, "Anak 6 Thn")).toContain("lebih kecil");
  });
});

describe("parent-insights", () => {
  it("builds biome interest, strongest skill, and tailored conversation starters", () => {
    const regions = loadRegions();
    const byRegion: Record<string, Animal[]> = {};
    for (const r of regions) {
      byRegion[r.id] = loadRegionAnimals(r.id);
    }
    const fresh = createProfile({ nickname: "Baru", avatar: "bulan", age: 6 });
    const freshInsights = buildParentInsights(fresh, regions, byRegion);
    expect(freshInsights.hasPracticedData).toBe(false);
    expect(freshInsights.skillRows.every((row) => row.pct === 0)).toBe(true);

    const profile = createProfile({ nickname: "Nadia", avatar: "bintang", age: 6 });
    profile.favorites.regions["hutan-tropis-asia"] = 4;
    profile.skills.observing.level = 3;
    profile.skills.observing.streakSuccess = 2;
    profile.skills.observing.practiced = 4;
    profile.collection["harimau-sumatra"] = {
      animalId: "harimau-sumatra",
      regionId: "hutan-tropis-asia",
      completedAt: "2026-12-28T02:00:00Z",
      attempts: 1,
    };

    const insights = buildParentInsights(profile, regions, byRegion);
    expect(insights.favoriteBiome?.id).toBe("hutan-tropis-asia");
    expect(insights.hasPracticedData).toBe(true);
    expect(insights.strongestSkill.skill).toBe("observing");
    expect(insights.strongestSkill.practiced).toBe(4);
    expect(insights.badgesEarned).toBe(1);
    expect(insights.conversationStarters[0]).toContain("Harimau Sumatra");
  });
});
