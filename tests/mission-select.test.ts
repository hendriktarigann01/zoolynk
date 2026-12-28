/**
 * Purpose: Unit tests for mission eligibility, selection, animal selection, and store favorites (PRD §5, §6).
 * Caller: vitest run
 * Dependencies: ../src/lib/game/mission-select, ../src/lib/game/store, vitest
 * Main Exports: none.
 * Side Effects: none.
 */

import { describe, expect, it } from "vitest";
import {
  buildChoices,
  isMissionEligible,
  selectEpisodeMissions,
  selectMission,
} from "../src/lib/game/mission-select";
import { useGameStore } from "../src/lib/game/store";
import type { Animal, Mission } from "../src/lib/game/types";

function animal(overrides: Partial<Animal> = {}): Animal {
  return {
    id: "a1",
    regionId: "terumbu-karang",
    name: "Ikan Badut",
    group: "Ikan",
    status: "published",
    tagline: "t",
    color: "#fff",
    silhouette: "fish",
    assets: [],
    placeholder: true,
    facts: [],
    missions: [],
    ...overrides,
  };
}

function mission(overrides: Partial<Mission> = {}): Mission {
  return {
    id: "m1",
    animalId: "a1",
    type: "beri-makan",
    skill: "recognizing",
    level: 1,
    prompt: "p",
    options: ["a", "b", "c", "d"],
    answer: "a",
    hint: "h",
    requires: [],
    ...overrides,
  };
}

describe("isMissionEligible", () => {
  it("rejects a sound mission for an animal without audio", () => {
    const m = mission({ type: "tebak-suara", requires: ["audio"] });
    expect(isMissionEligible(m, animal({ assets: [] }))).toBe(false);
    expect(isMissionEligible(m, animal({ assets: ["audio"] }))).toBe(true);
  });
});

describe("selectMission", () => {
  it("filters by per-skill level when levelForSkill is provided", () => {
    const list = [
      mission({ id: "m-rec-2", skill: "recognizing", level: 2 }),
      mission({ id: "m-obs-3", skill: "observing", level: 3 }),
    ];
    const picked = selectMission(list, {
      level: 1,
      levelForSkill: (skill) => (skill === "recognizing" ? 2 : 1),
      favorites: {},
    });
    expect(picked?.id).toBe("m-rec-2");
  });

  it("avoids repeating the last mission when alternatives exist", () => {
    const list = [mission({ id: "m1" }), mission({ id: "m2" })];
    for (let i = 0; i < 20; i += 1) {
      expect(selectMission(list, { level: 3, favorites: {}, lastMissionId: "m1" })?.id).toBe("m2");
    }
  });

  it("keeps non-favorites appearing while favoring favorite mission types", () => {
    const list = [
      mission({ id: "fav", type: "beri-makan" }),
      mission({ id: "other", type: "kamuflase" }),
    ];
    let fav = 0;
    let other = 0;
    let seed = 42;
    const rng = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    for (let i = 0; i < 1000; i += 1) {
      const picked = selectMission(list, {
        level: 3,
        favorites: {},
        favoriteMissionTypes: { "beri-makan": 3 },
        rng,
      });
      if (picked?.id === "fav") fav += 1;
      else other += 1;
    }
    expect(fav).toBeGreaterThan(other * 2);
    expect(other).toBeGreaterThan(100);
  });

  it("returns null when pool is empty", () => {
    expect(selectMission([], { level: 1, favorites: {} })).toBeNull();
  });

  it("builds a multi-challenge episode with tangkap-pakan first and age-based count", () => {
    const list = [
      mission({ id: "m-quiz-1", type: "beri-makan", level: 1 }),
      mission({ id: "m-quiz-2", type: "kamuflase", level: 2 }),
      mission({ id: "m-pakan", type: "tangkap-pakan", level: 1 }),
    ];
    const young = selectEpisodeMissions(list, 4, { level: 1, favorites: {} });
    expect(young).toHaveLength(2);
    expect(young[0].type).toBe("tangkap-pakan");
    expect(new Set(young.map((m) => m.id)).size).toBe(2);

    const older = selectEpisodeMissions(list, 6, { level: 2, favorites: {} });
    expect(older).toHaveLength(3);
    expect(older[0].type).toBe("tangkap-pakan");
    expect(new Set(older.map((m) => m.id)).size).toBe(3);
  });
});

describe("buildChoices", () => {
  it("scales option count by level and always includes the answer", () => {
    const m = mission({ options: ["a", "b", "c", "d"] });
    expect(buildChoices(m, 1)).toHaveLength(2);
    expect(buildChoices(m, 2)).toHaveLength(3);
    expect(buildChoices(m, 3)).toHaveLength(4);
    expect(buildChoices(m, 3)).toContain(m.answer);
  });
});

describe("store favorites", () => {
  it("increments favorites only when mission passed", () => {
    useGameStore.getState().resetAll();
    useGameStore.getState().ensureGuestProfile(5);

    useGameStore.getState().recordOutcome({
      animalId: "ikan-badut",
      regionId: "terumbu-karang",
      missionId: "m-1",
      skill: "recognizing",
      type: "beri-makan",
      passed: false,
      hintsUsed: 0,
      elapsedMs: 1000,
    });

    let active = useGameStore.getState().profiles[0];
    expect(active.favorites.animals["ikan-badut"]).toBeUndefined();
    expect(active.favorites.missionTypes?.["beri-makan"]).toBeUndefined();

    useGameStore.getState().recordOutcome({
      animalId: "ikan-badut",
      regionId: "terumbu-karang",
      missionId: "m-1",
      skill: "recognizing",
      type: "beri-makan",
      passed: true,
      hintsUsed: 0,
      elapsedMs: 1000,
    });

    active = useGameStore.getState().profiles[0];
    expect(active.favorites.animals["ikan-badut"]).toBe(1);
    expect(active.favorites.missionTypes?.["beri-makan"]).toBe(1);
  });
});
