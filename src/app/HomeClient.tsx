/**
 * Purpose: Home — guest age onboarding, profile switcher, region picker (PRD §4, §5).
 * Caller: src/app/page.tsx
 * Dependencies: useGameStore, BigButton, AgePicker, RegionPicker, useHydrated
 * Main Exports: HomeClient
 * Side Effects: writes active profile + region to localStorage.
 */

"use client";

import { Award, BookOpen, LogIn, Play, Sparkles, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AgePicker } from "@/components/game/AgePicker";
import { RegionPicker } from "@/components/game/RegionPicker";
import { BigButton } from "@/components/ui/BigButton";
import { KidAvatar } from "@/components/ui/KidAvatar";
import { evaluateBadges, getDailyGoal } from "@/lib/game/achievements";
import { useGameStore } from "@/lib/game/store";
import { useHydrated } from "@/lib/game/useHydrated";

type HomeView = "menu" | "age" | "region";

export function HomeClient() {
  const router = useRouter();
  const profiles = useGameStore((state) => state.profiles);
  const activeProfileId = useGameStore((state) => state.activeProfileId);
  const setActiveProfile = useGameStore((state) => state.setActiveProfile);
  const ensureGuestProfile = useGameStore((state) => state.ensureGuestProfile);
  const hydrated = useHydrated();
  const [view, setView] = useState<HomeView>("menu");

  const active = profiles.find((profile) => profile.id === activeProfileId) ?? profiles[0];

  if (!hydrated) {
    return <main className="h-full" />;
  }

  if (view === "age") {
    return (
      <main className="mx-auto flex h-full w-full max-w-md flex-col justify-center p-6">
        <AgePicker
          onBack={() => setView("menu")}
          onPick={(age) => {
            ensureGuestProfile(age);
            setView("region");
          }}
        />
      </main>
    );
  }

  if (!active) {
    return (
      <main className="mx-auto flex h-full w-full max-w-md flex-col justify-between gap-8 p-6 pb-10">
        <div className="pt-14">
          <h1 className="text-5xl font-black tracking-tight">Zoolynk</h1>
        </div>
        <div className="flex flex-col gap-3">
          <BigButton
            tone="sea"
            className="flex w-full items-center justify-center gap-2.5"
            onClick={() => setView("age")}
          >
            <Play className="h-5 w-5" />
            <span>Main</span>
          </BigButton>
          <div className="grid grid-cols-2 gap-3">
            <BigButton
              tone="plain"
              className="flex items-center justify-center gap-2"
              onClick={() => router.push("/masuk")}
            >
              <LogIn className="h-5 w-5" />
              <span>Masuk</span>
            </BigButton>
            <BigButton
              tone="plain"
              className="flex items-center justify-center gap-2"
              onClick={() => router.push("/daftar")}
            >
              <UserPlus className="h-5 w-5" />
              <span>Daftar</span>
            </BigButton>
          </div>
          <BigButton
            tone="plain"
            className="flex w-full items-center justify-center gap-2"
            onClick={() => router.push("/orang-tua")}
          >
            <Users className="h-5 w-5" />
            <span>Orang tua</span>
          </BigButton>
        </div>
      </main>
    );
  }

  if (view === "region") {
    return (
      <main className="mx-auto flex h-full w-full max-w-md flex-col justify-center p-6">
        <RegionPicker
          collection={active.collection}
          onBack={() => setView("menu")}
          onSelect={(regionId) => {
            setActiveProfile(active.id);
            router.push(`/play?region=${regionId}`);
          }}
        />
      </main>
    );
  }

  const dailyGoal = getDailyGoal(active.collection);
  const allBadges = evaluateBadges(active.collection, active.memoryStats);
  const earnedBadges = allBadges.filter((b) => b.earned).length;
  const totalBadges = allBadges.length;

  return (
    <main className="mx-auto flex h-full w-full max-w-md flex-col justify-between gap-6 p-6 pb-10">
      <div className="flex items-center gap-3 pt-10">
        <KidAvatar name={active.avatar} size="lg" />
        <div>
          <h1 className="text-4xl font-black tracking-tight">Zoolynk</h1>
          <p className="text-lg font-semibold text-deep/80">Halo, {active.nickname}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="flex items-center gap-2.5 rounded-2xl border-2 border-ink bg-white px-3.5 py-2.5 shadow-[0_3px_0_0_var(--color-ink)]">
          <Sparkles className="h-5 w-5 shrink-0 text-coral" />
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-deep/65">
              Target Hari Ini
            </p>
            <p className="text-sm font-black text-ink">
              {Math.min(dailyGoal.doneToday, dailyGoal.target)}/{dailyGoal.target} satwa
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 rounded-2xl border-2 border-ink bg-white px-3.5 py-2.5 shadow-[0_3px_0_0_var(--color-ink)]">
          <Award className="h-5 w-5 shrink-0 text-sea" />
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-deep/65">
              Lencana
            </p>
            <p className="text-sm font-black text-ink">
              {earnedBadges}/{totalBadges} terbuka
            </p>
          </div>
        </div>
      </div>

      {profiles.length > 1 ? (
        <div className="grid grid-cols-3 gap-3">
          {profiles.map((profile) => (
            <BigButton
              key={profile.id}
              tone={profile.id === active.id ? "coral" : "plain"}
              className="flex items-center justify-center gap-2 px-3"
              onClick={() => setActiveProfile(profile.id)}
            >
              <KidAvatar name={profile.avatar} size="sm" />
              <span className="truncate text-sm font-bold">{profile.nickname}</span>
            </BigButton>
          ))}
        </div>
      ) : null}

      <div className="flex flex-col gap-3">
        <BigButton
          tone="sea"
          className="flex w-full items-center justify-center gap-2.5"
          onClick={() => {
            setActiveProfile(active.id);
            setView("region");
          }}
        >
          <Play className="h-5 w-5" />
          <span>Main</span>
        </BigButton>
        <BigButton
          tone="plain"
          className="flex w-full items-center justify-center gap-2"
          onClick={() => router.push("/koleksi")}
        >
          <BookOpen className="h-5 w-5" />
          <span>Koleksi</span>
        </BigButton>
        <BigButton
          tone="plain"
          className="flex w-full items-center justify-center gap-2"
          onClick={() => router.push("/orang-tua")}
        >
          <Users className="h-5 w-5" />
          <span>Orang tua</span>
        </BigButton>
      </div>
    </main>
  );
}
