/**
 * Purpose: Client home screen — pick age, start playing (no account yet).
 * Caller: page.tsx
 * Dependencies: useGameStore, BigButton, useHydrated
 * Main Exports: HomeClient
 * Side Effects: writes age to localStorage.
 */

"use client";

import { useRouter } from "next/navigation";
import { BigButton } from "@/components/ui/BigButton";
import { useGameStore } from "@/lib/game/store";
import { useHydrated } from "@/lib/game/useHydrated";

const AGES = [3, 4, 5, 6, 7, 8];

export function HomeClient() {
  const router = useRouter();
  const setAge = useGameStore((state) => state.setAge);
  const age = useGameStore((state) => state.age);
  const hydrated = useHydrated();

  return (
    <main className="mx-auto flex min-h-full w-full max-w-md flex-col justify-between gap-8 p-6 pb-10">
      <div className="pt-10">
        <h1 className="text-5xl font-black tracking-tight">Zoolynk</h1>
        <p className="mt-2 text-lg text-deep/80">Cari hewan, amati, kumpulkan.</p>
      </div>

      <div>
        <p className="mb-3 text-lg font-semibold">Umur</p>
        <div className="grid grid-cols-3 gap-3">
          {AGES.map((value) => (
            <BigButton
              key={value}
              tone={hydrated && age === value ? "coral" : "plain"}
              onClick={() => setAge(value)}
            >
              {value}
            </BigButton>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <BigButton tone="sea" className="w-full" onClick={() => router.push("/play")}>
          Main
        </BigButton>
        <BigButton tone="plain" className="w-full" onClick={() => router.push("/koleksi")}>
          Koleksi
        </BigButton>
      </div>
    </main>
  );
}
