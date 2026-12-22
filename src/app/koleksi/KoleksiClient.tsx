/**
 * Purpose: Collection book — cards of animals the active child has met (PRD §5).
 * Caller: src/app/koleksi/page.tsx
 * Dependencies: useGameStore, loader, useHydrated
 * Main Exports: KoleksiClient
 * Side Effects: reads localStorage via store.
 */

"use client";

import Link from "next/link";
import { loadRegionAnimals, loadRegions, visibleFacts } from "@/lib/content/loader";
import { currentProfile, useGameStore } from "@/lib/game/store";
import { useHydrated } from "@/lib/game/useHydrated";

export function KoleksiClient() {
  const hydrated = useHydrated();
  const profile = useGameStore(currentProfile);
  const regions = loadRegions();
  const collection = profile?.collection ?? {};

  return (
    <main className="mx-auto min-h-full w-full max-w-md p-6 pb-10">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/" className="text-lg font-bold">
          ← Kembali
        </Link>
        <h1 className="text-2xl font-black">Koleksi</h1>
        <span className="text-lg font-bold">{hydrated ? Object.keys(collection).length : 0}</span>
      </div>

      {hydrated && !profile ? (
        <p className="text-lg">Belum ada profil.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {regions.map((region) => (
            <section key={region.id}>
              <p className="mb-2 text-base font-bold text-deep/70">{region.name}</p>
              <div className="grid grid-cols-2 gap-3">
                {loadRegionAnimals(region.id).map((animal) => {
                  const owned = hydrated && Boolean(collection[animal.id]);
                  return (
                    <div
                      key={animal.id}
                      className={`rounded-3xl border-2 border-ink p-4 ${owned ? "bg-foam" : "bg-ink/5"}`}
                    >
                      <div
                        className="mb-3 h-20 rounded-2xl"
                        style={{ background: owned ? animal.color : "var(--color-ink)" }}
                      />
                      <p className="text-base font-bold leading-tight">
                        {owned ? animal.name : "?"}
                      </p>
                      <p className="mt-1 text-sm leading-tight text-deep/70">
                        {owned ? visibleFacts(animal)[0]?.text : "Belum ditemukan"}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
