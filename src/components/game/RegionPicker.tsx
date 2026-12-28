/**
 * Purpose: Region selector before entering /play across all published biomes (PRD §5, §8).
 * Caller: HomeClient
 * Dependencies: lucide-react, ../../lib/content/loader, ../../lib/game/types, ../../lib/game/worlds, react
 * Main Exports: RegionPicker
 * Side Effects: none.
 */

"use client";

import { ArrowLeft, Droplets, Trees, Waves } from "lucide-react";
import { loadRegionAnimals, loadRegions } from "@/lib/content/loader";
import type { CollectionEntry } from "@/lib/game/types";
import { getWorldConfig } from "@/lib/game/worlds";

interface RegionPickerProps {
  collection: Record<string, CollectionEntry>;
  onSelect: (regionId: string) => void;
  onBack: () => void;
}

export function RegionPicker({ collection, onSelect, onBack }: RegionPickerProps) {
  const regions = loadRegions();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <button type="button" onClick={onBack} className="flex items-center gap-1.5 text-lg font-bold">
          <ArrowLeft className="h-5 w-5" />
          <span>Kembali</span>
        </button>
        <span className="text-base font-bold text-deep/70">Pilih tempat</span>
      </div>

      <div className="flex flex-col gap-4">
        {regions.map((region) => {
          const animals = loadRegionAnimals(region.id);
          const ownedCount = animals.filter((animal) => Boolean(collection[animal.id])).length;
          const world = getWorldConfig(region.id);
          const Icon =
            world.iconKind === "trees" ? Trees : world.iconKind === "droplets" ? Droplets : Waves;
          return (
            <button
              key={region.id}
              type="button"
              onClick={() => onSelect(region.id)}
              className={`flex min-h-24 items-center justify-between rounded-[2rem] border-2 border-ink px-6 py-4 text-left text-white shadow-[0_6px_0_0_var(--color-ink)] active:translate-y-[3px] active:shadow-none ${world.cardBgClass}`}
            >
              <div className="flex items-center gap-4">
                <Icon className="h-8 w-8 shrink-0" />
                <div>
                  <p className="text-2xl font-black leading-tight">{region.name}</p>
                  <p className="mt-1 text-base font-semibold text-white/90">
                    {ownedCount} / {animals.length} hewan
                  </p>
                </div>
              </div>
              <span className="rounded-full border-2 border-ink bg-foam px-4 py-1 text-sm font-bold text-ink">
                Main
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
