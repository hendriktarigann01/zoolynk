/**
 * Purpose: Play loop — cari, amati, misi, koleksi, jeda istirahat (PRD §5, §7).
 * Caller: src/app/play/page.tsx
 * Dependencies: Scene, PlaceholderAnimal, ReefBackdrop, MissionPanel, store, loader
 * Main Exports: PlayClient
 * Side Effects: writes progress + play time to localStorage.
 */

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Scene } from "@/components/game/Scene";
import { PlaceholderAnimal } from "@/components/game/PlaceholderAnimal";
import { ReefBackdrop } from "@/components/game/ReefBackdrop";
import { MissionPanel } from "@/components/game/MissionPanel";
import { BreakSheet } from "@/components/game/BreakSheet";
import { BigButton } from "@/components/ui/BigButton";
import { loadRegionAnimals, visibleFacts } from "@/lib/content/loader";
import { isMissionEligible, selectMission } from "@/lib/game/mission-select";
import { currentProfile, useGameStore } from "@/lib/game/store";
import { useHydrated } from "@/lib/game/useHydrated";
import { useSpeech } from "@/lib/game/useSpeech";
import type { Level, Mission } from "@/lib/game/types";

type Phase = "cari" | "amati" | "misi" | "koleksi";

function skillOf(animal: { missions: { skill: Mission["skill"] }[] }): Mission["skill"] {
  return animal.missions[0]?.skill ?? "recognizing";
}

export function PlayClient({ regionId }: { regionId: string }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const animals = useMemo(() => loadRegionAnimals(regionId), [regionId]);
  const profile = useGameStore(currentProfile);

  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("cari");
  const [hintShown, setHintShown] = useState(false);
  const [lastChoice, setLastChoice] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [breakDue, setBreakDue] = useState(false);

  const recordOutcome = useGameStore((state) => state.recordOutcome);
  const addPlayMs = useGameStore((state) => state.addPlayMs);
  const markBreak = useGameStore((state) => state.markBreak);
  const startedRef = useRef<number>(0);
  const { speak, enabled, toggle } = useSpeech();

  const animal = animals[index];

  useEffect(() => {
    startedRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const interval = window.setInterval(() => {
      addPlayMs(5000);
      const active = useGameStore.getState();
      if (!active.activeProfileId) return;
      const current = active.profiles.find((item) => item.id === active.activeProfileId);
      if (!current) return;
      const limit = current.session.reminderMinutes * 60_000;
      const since = Date.now() - current.session.lastBreakAt;
      if (since >= limit) setBreakDue(true);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [hydrated, addPlayMs]);

  const level: Level = animal
    ? (profile?.skills[skillOf(animal)]?.level ?? profile?.level ?? 1)
    : 1;

  const mission = useMemo(() => {
    if (!animal || !profile) return null;
    const candidates = animal.missions.filter((item) => isMissionEligible(item, animal));
    return selectMission(candidates, {
      level,
      favorites: profile.favorites.animals,
    });
  }, [animal, level, profile]);

  const handleFound = useCallback(() => {
    speak("Kamu menemukannya.");
    setPhase("amati");
  }, [speak]);

  const handleObserveDone = useCallback(() => {
    speak("Sekarang jawab pertanyaannya.");
    setPhase("misi");
    setHintShown(false);
    setLastChoice(null);
  }, [speak]);

  const finishMission = useCallback(() => {
    setPhase("koleksi");
  }, []);

  const handleAnswer = useCallback(
    (choice: string) => {
      if (!mission || !animal) return;
      setLastChoice(choice);
      const passed = choice === mission.answer;
      recordOutcome({
        animalId: animal.id,
        regionId,
        missionId: mission.id,
        skill: mission.skill,
        type: mission.type,
        passed,
        hintsUsed: hintShown ? 1 : 0,
        elapsedMs: Date.now() - startedRef.current,
      });
      if (passed) {
        speak("Benar.");
        finishMission();
        return;
      }
      speak("Coba sekali lagi.");
      setHintShown(true);
      setAttempt((value) => value + 1);
    },
    [animal, mission, recordOutcome, regionId, hintShown, speak, finishMission],
  );

  const nextAnimal = useCallback(() => {
    setIndex((value) => (value + 1) % animals.length);
    setPhase("cari");
    setAttempt(0);
    setHintShown(false);
    setLastChoice(null);
    startedRef.current = Date.now();
  }, [animals.length]);

  if (!hydrated) return <main className="h-full" />;

  if (!profile) {
    return (
      <main className="grid h-full place-items-center p-8">
        <BigButton tone="sea" onClick={() => router.push("/orang-tua")}>
          Buat profil dulu
        </BigButton>
      </main>
    );
  }

  if (!animal) {
    return (
      <main className="grid h-full place-items-center p-8">
        <p className="text-lg">Belum ada hewan.</p>
      </main>
    );
  }

  return (
    <main className="relative h-full w-full overflow-hidden">
      <Scene>
        <ReefBackdrop />
        <PlaceholderAnimal color={animal.color} onSelect={handleFound} />
      </Scene>

      <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between p-4">
        <button
          type="button"
          onClick={() => router.push("/")}
          className="pointer-events-auto min-h-12 rounded-full border-2 border-ink bg-foam px-4 text-base font-bold"
          aria-label="Kembali"
        >
          ← {animal.name}
        </button>
        <button
          type="button"
          onClick={toggle}
          className="pointer-events-auto min-h-12 rounded-full border-2 border-ink bg-foam px-4 text-base font-bold"
        >
          {enabled ? "Suara" : "Bisu"}
        </button>
      </header>

      {phase === "cari" ? (
        <div className="absolute inset-x-0 bottom-6 z-20 flex justify-center px-5">
          <div className="w-full max-w-sm rounded-[2rem] border-2 border-ink bg-foam p-4 shadow-[0_6px_0_0_var(--color-ink)]">
            <p className="mb-3 text-center text-2xl font-bold leading-tight">Ketuk hewannya</p>
            <BigButton
              tone="sea"
              className="min-h-14 w-full text-lg"
              onClick={() => speak(`Cari ${animal.name}`)}
            >
              Dengar
            </BigButton>
          </div>
        </div>
      ) : null}

      {phase === "amati" ? (
        <div className="absolute inset-x-0 bottom-6 z-20 flex justify-center px-5">
          <div className="w-full max-w-sm rounded-[2rem] border-2 border-ink bg-foam p-4 shadow-[0_6px_0_0_var(--color-ink)]">
            <p className="mb-3 text-center text-2xl font-bold leading-tight">{animal.tagline}</p>
            <BigButton tone="sea" className="min-h-14 w-full text-lg" onClick={handleObserveDone}>
              Sudah
            </BigButton>
          </div>
        </div>
      ) : null}

      {phase === "misi" && mission ? (
        <MissionPanel
          key={attempt}
          mission={mission}
          level={level}
          hintShown={hintShown}
          onHint={() => {
            setHintShown(true);
            speak(mission.hint);
          }}
          onAnswer={handleAnswer}
          lastChoice={lastChoice}
        />
      ) : null}

      {phase === "koleksi" ? (
        <div className="absolute inset-0 z-30 grid place-items-center bg-ink/80 p-6">
          <div className="w-full max-w-sm rounded-[2rem] border-2 border-ink bg-foam p-6">
            <p className="text-center text-2xl font-bold">Kartu baru</p>
            <p className="mt-1 text-center text-lg">{animal.name}</p>
            <p className="mt-3 text-center text-base text-deep/80">
              {visibleFacts(animal)[0]?.text}
            </p>
            <BigButton tone="coral" className="mt-6 w-full" onClick={nextAnimal}>
              Lagi
            </BigButton>
          </div>
        </div>
      ) : null}

      {breakDue && phase === "koleksi" ? (
        <BreakSheet
          minutes={profile.session.reminderMinutes}
          onRest={() => {
            markBreak();
            setBreakDue(false);
            router.push("/");
          }}
          onContinue={() => {
            markBreak();
            setBreakDue(false);
            nextAnimal();
          }}
        />
      ) : null}
    </main>
  );
}
