/**
 * Purpose: Resolve the region/animal bundle for a play session.
 * Caller: play page, koleksi page, tests.
 * Dependencies: ../game/types, ./regions/terumbu-karang
 * Main Exports: loadRegions, loadRegion, loadRegionAnimals, visibleFacts.
 * Side Effects: none.
 *
 * Data masih statis (Opsi B). Saat Supabase dipasang, modul ini tetap jadi
 * satu-satunya titik ganti sumber data.
 */

import type { Animal, Fact, Region } from "../game/types";
import { REGION_HUTAN, REGION_HUTAN_ANIMALS } from "./regions/hutan-tropis-asia";
import { REGION_SUNGAI, REGION_SUNGAI_ANIMALS } from "./regions/sungai-danau-rawa";
import { REGION_TERUMBU, REGION_TERUMBU_ANIMALS } from "./regions/terumbu-karang";

export const REGIONS: Region[] = [REGION_TERUMBU, REGION_HUTAN, REGION_SUNGAI];

const ANIMALS: Record<string, Animal[]> = {
  "terumbu-karang": REGION_TERUMBU_ANIMALS,
  "hutan-tropis-asia": REGION_HUTAN_ANIMALS,
  "sungai-danau-rawa": REGION_SUNGAI_ANIMALS,
};

export function loadRegions(): Region[] {
  return REGIONS.filter((region) => region.status === "published").sort(
    (a, b) => a.order - b.order,
  );
}

export function loadRegion(regionId: string): Region | null {
  return loadRegions().find((region) => region.id === regionId) ?? null;
}

export function loadRegionAnimals(regionId: string): Animal[] {
  return (ANIMALS[regionId] ?? []).filter((animal) => animal.status === "published");
}

export function visibleFacts(animal: Animal): Fact[] {
  return animal.facts.filter(
    (fact) => fact.status === "verified" && Boolean(fact.sourceUrl) && Boolean(fact.checkedAt),
  );
}
