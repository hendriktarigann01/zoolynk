/**
 * Purpose: Unit tests for mission eligibility and selection (PRD §5).
 * Caller: vitest run
 * Dependencies: ../src/lib/game/mission-select, vitest
 * Main Exports: none.
 * Side Effects: none.
 */

import { describe, expect, it } from "vitest";
import { buildChoices, isMissionEligible, selectMission } from "../src/lib/game/mission-select";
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
  it("filters by level", () => {
    const list = [mission({ id: "m1", level: 1 }), mission({ id: "m3", level: 3 })];
    const picked = selectMission(list, { level: 1, favorites: {} });
    expect(picked?.id).toBe("m1");
  });

  it("avoids repeating the last mission when alternatives exist", () => {
    const list = [mission({ id: "m1" }), mission({ id: "m2" })];
    for (let i = 0; i < 20; i += 1) {
      expect(selectMission(list, { level: 3, favorites: {}, lastMissionId: "m1" })?.id).toBe("m2");
    }
  });

  it("keeps non-favorites appearing while favoring favorites", () => {
    const list = [mission({ id: "fav" }), mission({ id: "other" })];
    let fav = 0;
    let other = 0;
    let seed = 42;
    const rng = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    for (let i = 0; i < 1000; i += 1) {
      const picked = selectMission(list, { level: 3, favorites: { a1: 3 }, rng });
      if (picked?.id === "fav") fav += 1;
      else other += 1;
    }
    expect(fav).toBeGreaterThan(other);
    expect(other).toBeGreaterThan(100);
  });

  it("returns null when pool is empty", () => {
    expect(selectMission([], { level: 1, favorites: {} })).toBeNull();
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
