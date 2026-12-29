/**
 * Purpose: Home — guest age onboarding, centered logo, parent context & guide, profile dropdown, region picker (PRD §4, §5).
 * Caller: src/app/page.tsx
 * Dependencies: useGameStore, BigButton, AgePicker, RegionPicker, ZoolynkLogo, GuideModal, PageLoader, useHydrated
 * Main Exports: HomeClient
 * Side Effects: writes active profile + region to localStorage.
 */

"use client";

import {
  Award,
  BookOpen,
  Check,
  ChevronDown,
  HelpCircle,
  LogIn,
  Play,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AgePicker } from "@/components/game/AgePicker";
import { RegionPicker } from "@/components/game/RegionPicker";
import { BigButton } from "@/components/ui/BigButton";
import { DevCredit } from "@/components/ui/DevCredit";
import { GuideModal } from "@/components/ui/GuideModal";
import { KidAvatar } from "@/components/ui/KidAvatar";
import { PageLoader } from "@/components/ui/PageLoader";
import { ZoolynkLogo } from "@/components/ui/ZoolynkLogo";
import { evaluateBadges, getDailyGoal } from "@/lib/game/achievements";
import { useGameStore } from "@/lib/game/store";
import { useHydrated } from "@/lib/game/useHydrated";

type HomeView = "menu" | "age" | "region";

const TRUST_PILLS = ["Usia 3–12 Tahun", "Tanpa Iklan", "Gratis"] as const;

export function HomeClient() {
  const router = useRouter();
  const profiles = useGameStore((state) => state.profiles);
  const activeProfileId = useGameStore((state) => state.activeProfileId);
  const setActiveProfile = useGameStore((state) => state.setActiveProfile);
  const ensureGuestProfile = useGameStore((state) => state.ensureGuestProfile);
  const hydrated = useHydrated();
  const [view, setView] = useState<HomeView>("menu");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const active = profiles.find((profile) => profile.id === activeProfileId) ?? profiles[0];

  useEffect(() => {
    if (!dropdownOpen) return;
    function handleOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setDropdownOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [dropdownOpen]);

  if (!hydrated) {
    return <PageLoader />;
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
      <main className="mx-auto flex h-full w-full max-w-md flex-col justify-between gap-6 p-6 pb-8">
        <div className="flex flex-col items-center gap-3 pt-6 text-center">
          <h1 className="leading-none">
            <ZoolynkLogo className="h-auto w-56" />
          </h1>
          <p className="max-w-xs type-body text-deep/85">
            Jelajah 3D mengenal 60 satwa Nusantara dengan cerita suara bahasa Indonesia.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {TRUST_PILLS.map((label) => (
              <span
                key={label}
                className="inline-flex items-center gap-1 rounded-full border border-ink/25 bg-white px-2.5 py-0.5 type-caption text-deep"
              >
                <ShieldCheck className="h-3 w-3 text-leaf" />
                <span>{label}</span>
              </span>
            ))}
          </div>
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
          <div className="grid grid-cols-2 gap-3">
            <BigButton
              tone="plain"
              className="flex items-center justify-center gap-2 px-3"
              onClick={() => router.push("/orang-tua")}
            >
              <Users className="h-5 w-5 shrink-0" />
              <span>Orang tua</span>
            </BigButton>
            <BigButton
              tone="plain"
              className="flex items-center justify-center gap-2 px-3"
              onClick={() => setGuideOpen(true)}
            >
              <HelpCircle className="h-5 w-5 shrink-0 text-sea" />
              <span>Panduan</span>
            </BigButton>
          </div>
          <DevCredit />
        </div>
        <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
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
    <main className="mx-auto flex h-full w-full max-w-md flex-col justify-between gap-4 p-6 pb-8">
      <div className="flex flex-col items-center gap-2 pt-3 text-center">
        <h1 className="leading-none">
          <ZoolynkLogo className="h-auto w-48" />
        </h1>
        <p className="max-w-xs type-body text-deep/85">
          Jelajah 3D mengenal 60 satwa Nusantara dengan cerita suara bahasa Indonesia.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {TRUST_PILLS.map((label) => (
            <span
              key={label}
              className="rounded-full border border-ink/20 bg-white/85 px-2.5 py-0.5 type-caption text-deep/80"
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            aria-expanded={dropdownOpen}
            aria-haspopup="listbox"
            onClick={() => setDropdownOpen((open) => !open)}
            className="flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-ink bg-white px-4 py-2.5 text-left shadow-[0_3px_0_0_var(--color-ink)] transition active:translate-y-[2px] active:shadow-none"
          >
            <div className="flex min-w-0 items-center gap-3">
              <KidAvatar name={active.avatar} size="md" />
              <div className="min-w-0">
                <p className="truncate type-subhead font-extrabold text-ink">Halo, {active.nickname}</p>
                <p className="type-caption text-deep/70">Umur {active.age} tahun</p>
              </div>
            </div>
            <ChevronDown
              className={`h-5 w-5 shrink-0 text-ink transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
            />
          </button>

          {dropdownOpen ? (
            <div
              role="listbox"
              aria-label="Pilih profil anak"
              className="absolute right-0 left-0 top-full z-20 mt-2 flex flex-col gap-1 rounded-2xl border-2 border-ink bg-white p-1.5 shadow-[0_6px_0_0_var(--color-ink)]"
            >
              {profiles.map((profile) => {
                const selected = profile.id === active.id;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      setActiveProfile(profile.id);
                      setDropdownOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left transition ${
                      selected ? "bg-foam font-extrabold text-ink" : "hover:bg-foam/60"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <KidAvatar name={profile.avatar} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-ink">
                          {profile.nickname}
                        </p>
                        <p className="type-caption font-medium text-deep/65">
                          Umur {profile.age} tahun
                        </p>
                      </div>
                    </div>
                    {selected ? <Check className="h-4 w-4 shrink-0 text-sea" /> : null}
                  </button>
                );
              })}

              <div className="mt-1 border-t border-ink/15 px-2.5 pt-2 pb-1">
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    router.push("/orang-tua");
                  }}
                  className="w-full text-left type-caption text-sea hover:underline"
                >
                  + Tambah profil di menu Orang tua
                </button>
              </div>
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="flex items-center gap-2.5 rounded-2xl border-2 border-ink bg-white px-3.5 py-2.5 shadow-[0_3px_0_0_var(--color-ink)]">
            <Sparkles className="h-5 w-5 shrink-0 text-coral" />
            <div className="min-w-0">
              <p className="type-caption uppercase tracking-wide text-deep/65">
                Target Hari Ini
              </p>
              <p className="text-sm font-extrabold text-ink">
                {Math.min(dailyGoal.doneToday, dailyGoal.target)}/{dailyGoal.target} satwa
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 rounded-2xl border-2 border-ink bg-white px-3.5 py-2.5 shadow-[0_3px_0_0_var(--color-ink)]">
            <Award className="h-5 w-5 shrink-0 text-sea" />
            <div className="min-w-0">
              <p className="type-caption uppercase tracking-wide text-deep/65">
                Lencana
              </p>
              <p className="text-sm font-extrabold text-ink">
                {earnedBadges}/{totalBadges} terbuka
              </p>
            </div>
          </div>
        </div>
      </div>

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
        <div className="grid grid-cols-2 gap-3">
          <BigButton
            tone="plain"
            className="flex items-center justify-center gap-2 px-3"
            onClick={() => router.push("/orang-tua")}
          >
            <Users className="h-5 w-5 shrink-0" />
            <span>Orang tua</span>
          </BigButton>
          <BigButton
            tone="plain"
            className="flex items-center justify-center gap-2 px-3"
            onClick={() => setGuideOpen(true)}
          >
            <HelpCircle className="h-5 w-5 shrink-0 text-sea" />
            <span>Panduan</span>
          </BigButton>
        </div>
        <DevCredit />
      </div>
      <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </main>
  );
}
