/**
 * Purpose: Unit tests for content validation rules (PRD §8).
 * Caller: vitest run
 * Dependencies: ../src/lib/content/validate, ../src/lib/content/regions/terumbu-karang, vitest
 * Main Exports: none.
 * Side Effects: none.
 */

import { describe, expect, it } from "vitest";
import { validateContent } from "../src/lib/content/validate";
import { loadRegionAnimals, REGIONS } from "../src/lib/content/loader";
import { REGION_TERUMBU } from "../src/lib/content/regions/terumbu-karang";
import { choiceIconKind } from "../src/components/game/missions/ChoiceIcon";
import { getVoiceEntriesForBatch } from "../src/lib/content/voice-manifest";
import { MINI_GAME_TYPES, type Animal } from "../src/lib/game/types";

function makeAnimal(overrides: Partial<Animal> = {}): Animal {
  return {
    id: "test-animal",
    regionId: REGION_TERUMBU.id,
    name: "Hewan Uji",
    group: "Ikan",
    status: "published",
    tagline: "Uji coba",
    color: "#1c8ea3",
    silhouette: "fish",
    assets: [],
    placeholder: true,
    story: [
      { id: "s-1", title: "Cerita 1", text: "Kalimat cerita pertama." },
      { id: "s-2", title: "Cerita 2", text: "Kalimat cerita kedua." },
    ],
    facts: [
      {
        id: "f-1",
        animalId: "test-animal",
        text: "Fakta terverifikasi.",
        sourceUrl: "https://www.iucnredlist.org/species/39375",
        checkedAt: "2026-12-24",
        status: "verified",
      },
    ],
    missions: [
      {
        id: "m-1",
        animalId: "test-animal",
        type: "beri-makan",
        skill: "recognizing",
        level: 1,
        prompt: "Apa makanannya?",
        options: ["Plankton", "Batu"],
        answer: "Plankton",
        hint: "Dekat karang.",
        requires: [],
      },
      {
        id: "m-2",
        animalId: "test-animal",
        type: "tangkap-pakan",
        skill: "observing",
        level: 1,
        prompt: "Bantu hewan uji menangkap plankton!",
        options: ["Plankton", "Batu"],
        answer: "Plankton",
        hint: "Ketuk plankton.",
        requires: [],
      },
    ],
    ...overrides,
  };
}

describe("validateContent", () => {
  it("passes on all shipped regions with zero errors and warnings", () => {
    const byRegion = Object.fromEntries(
      REGIONS.map((region) => [region.id, loadRegionAnimals(region.id)]),
    );
    const result = validateContent(REGIONS, byRegion);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it("rejects unverified facts and invalid source/date metadata", () => {
    const bad = makeAnimal({
      facts: [
        {
          id: "f-unverified",
          animalId: "test-animal",
          text: "Belum dicek.",
          sourceUrl: "https://animaldiversity.org/accounts/Amphiprion_ocellaris/",
          checkedAt: "2026-12-24",
          status: "unverified",
        },
        {
          id: "f-bad-url",
          animalId: "test-animal",
          text: "URL salah.",
          sourceUrl: "http://example.com",
          checkedAt: "24-12-2026",
          status: "verified",
        },
      ],
    });
    const result = validateContent([REGION_TERUMBU], { [REGION_TERUMBU.id]: [bad] });
    expect(result.errors.some((e) => e.includes("unverified"))).toBe(true);
    expect(result.errors.some((e) => e.includes("sourceUrl must be https://"))).toBe(true);
    expect(result.errors.some((e) => e.includes("checkedAt must be YYYY-MM-DD"))).toBe(true);
  });

  it("rejects published animal without verified facts", () => {
    const emptyFacts = makeAnimal({ facts: [] });
    const result = validateContent([REGION_TERUMBU], { [REGION_TERUMBU.id]: [emptyFacts] });
    expect(result.errors.some((e) => e.includes("at least 1 verified fact"))).toBe(true);
  });

  it("rejects missions with missing answer, duplicates, or too few options for level", () => {
    const badMission = makeAnimal({
      missions: [
        {
          id: "m-bad",
          animalId: "test-animal",
          type: "tangkap-pakan",
          skill: "observing",
          level: 3,
          prompt: "Tangkap?",
          options: ["A", "A", "B"],
          answer: "C",
          hint: "Coba lagi.",
          requires: [],
        },
      ],
    });
    const result = validateContent([REGION_TERUMBU], { [REGION_TERUMBU.id]: [badMission] });
    expect(result.errors.some((e) => e.includes("answer not among options"))).toBe(true);
    expect(result.errors.some((e) => e.includes("duplicate options"))).toBe(true);
    expect(result.errors.some((e) => e.includes("at least 4 options for level 3"))).toBe(true);
  });

  it("rejects published animal with fewer than 2 story beats", () => {
    const shortStory = makeAnimal({
      story: [{ id: "s-only", title: "Satu", text: "Hanya satu." }],
    });
    const result = validateContent([REGION_TERUMBU], { [REGION_TERUMBU.id]: [shortStory] });
    expect(result.errors.some((e) => e.includes("at least 2 story beats"))).toBe(true);
  });

  it("provides dedicated non-generic icons for every shipped quiz option", () => {
    const seenMiniGames = new Set<string>();
    for (const region of REGIONS) {
      for (const animal of loadRegionAnimals(region.id)) {
        for (const mission of animal.missions) {
          if (MINI_GAME_TYPES.has(mission.type)) {
            seenMiniGames.add(mission.type);
            continue;
          }
          for (const opt of mission.options) {
            expect(choiceIconKind(opt), `${animal.id}: "${opt}"`).not.toBe("generic");
          }
        }
      }
    }
    expect(seenMiniGames).toEqual(new Set(["tangkap-pakan", "cari-kamuflase", "ikuti-jejak"]));
  });

  it("keeps all 4 ElevenLabs voice batch counts unchanged", () => {
    expect(getVoiceEntriesForBatch("terumbu-karang")).toHaveLength(55);
    expect(getVoiceEntriesForBatch("terumbu-karang-batch2")).toHaveLength(50);
    expect(getVoiceEntriesForBatch("hutan-tropis-asia")).toHaveLength(101);
    expect(getVoiceEntriesForBatch("sungai-danau-rawa")).toHaveLength(101);
  });
});
