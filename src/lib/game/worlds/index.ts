/**
 * Purpose: Registry of all playable 3D world configurations.
 * Caller: PlayClient, KoleksiClient, PlayPage
 * Dependencies: ./types, ./terumbu-karang, ../world-math
 * Main Exports: WORLDS, getWorldConfig, findHabitat
 * Side Effects: none.
 */

import type { HabitatSpot } from "../world-math";
import { HUTAN_WORLD } from "./hutan-tropis-asia";
import { SUNGAI_WORLD } from "./sungai-danau-rawa";
import { TERUMBU_WORLD } from "./terumbu-karang";
import type { WorldConfig } from "./types";

export const WORLDS: Record<string, WorldConfig> = {
  "terumbu-karang": TERUMBU_WORLD,
  "hutan-tropis-asia": HUTAN_WORLD,
  "sungai-danau-rawa": SUNGAI_WORLD,
};

export function getWorldConfig(regionId: string): WorldConfig {
  return WORLDS[regionId] ?? TERUMBU_WORLD;
}

export function findHabitat(animalId: string, regionId?: string): HabitatSpot | undefined {
  if (regionId && WORLDS[regionId]?.habitats[animalId]) {
    return WORLDS[regionId].habitats[animalId];
  }
  for (const world of Object.values(WORLDS)) {
    if (world.habitats[animalId]) return world.habitats[animalId];
  }
  return undefined;
}
