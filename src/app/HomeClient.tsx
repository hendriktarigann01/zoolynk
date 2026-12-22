/**
 * Purpose: Home — pick child profile, then play (PRD §4, minimal text).
 * Caller: src/app/page.tsx
 * Dependencies: useGameStore, BigButton, useHydrated
 * Main Exports: HomeClient
 * Side Effects: writes active profile + region to localStorage.
 */

"use client";

import { useRouter } from "next/navigation";
import { BigButton } from "@/components/ui/BigButton";
import { avatarGlyph } from "@/lib/game/avatar";
import { useGameStore } from "@/lib/game/store";
import { useHydrated } from "@/lib/game/useHydrated";

export function HomeClient() {
  const router = useRouter();
  const profiles = useGameStore((state) => state.profiles);
  const activeProfileId = useGameStore((state) => state.activeProfileId);
  const setActiveProfile = useGameStore((state) => state.setActiveProfile);
  const hydrated = useHydrated();

  const active = profiles.find((profile) => profile.id === activeProfileId) ?? profiles[0];

  if (!hydrated) {
    return <main className="h-full" />;
  }

  if (!active) {
    return (
      <main className="mx-auto flex h-full w-full max-w-md flex-col justify-center gap-6 p-6">
        <h1 className="text-5xl font-black tracking-tight">Zoolynk</h1>
        <BigButton tone="sea" className="w-full" onClick={() => router.push("/orang-tua")}>
          Mulai
        </BigButton>
      </main>
    );
  }

  return (
    <main className="mx-auto flex h-full w-full max-w-md flex-col justify-between gap-8 p-6 pb-10">
      <div className="pt-10">
        <h1 className="text-5xl font-black tracking-tight">Zoolynk</h1>
        <p className="mt-2 text-lg text-deep/80">Halo, {active.nickname}</p>
      </div>

      {profiles.length > 1 ? (
        <div className="grid grid-cols-3 gap-3">
          {profiles.map((profile) => (
            <BigButton
              key={profile.id}
              tone={profile.id === active.id ? "coral" : "plain"}
              onClick={() => setActiveProfile(profile.id)}
            >
              {avatarGlyph(profile.avatar)}
            </BigButton>
          ))}
        </div>
      ) : null}

      <div className="flex flex-col gap-3">
        <BigButton
          tone="sea"
          className="w-full"
          onClick={() => {
            setActiveProfile(active.id);
            router.push("/play");
          }}
        >
          Main
        </BigButton>
        <BigButton tone="plain" className="w-full" onClick={() => router.push("/koleksi")}>
          Koleksi
        </BigButton>
        <BigButton tone="plain" className="w-full" onClick={() => router.push("/orang-tua")}>
          Orang tua
        </BigButton>
      </div>
    </main>
  );
}
