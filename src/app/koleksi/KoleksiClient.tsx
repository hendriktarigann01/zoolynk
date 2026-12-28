/**
 * Purpose: Collection encyclopedia — 2D real wildlife cards, locked silhouettes, and story modal (PRD §5).
 * Caller: src/app/koleksi/page.tsx
 * Dependencies: lucide-react, useGameStore, loader, useHydrated, useSpeech, reef-world, BigButton
 * Main Exports: KoleksiClient
 * Side Effects: reads localStorage via store and plays Indonesian voice narration.
 */

"use client";

import {
  ArrowLeft,
  ArrowRight,
  Award,
  ChevronDown,
  ChevronUp,
  Compass,
  Crown,
  Droplets,
  Gamepad2,
  HelpCircle,
  Ruler,
  Sparkles,
  Trees,
  Volume2,
  Waves,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { MemoryMatchModal } from "@/components/game/MemoryMatchModal";
import { BigButton } from "@/components/ui/BigButton";
import {
  describeSizeComparison,
  formatSizeLabel,
  getAnimalRealMeters,
  SIZE_REFERENCES,
  type SizeReference,
} from "@/lib/content/animal-sizes";
import { loadRegionAnimals, loadRegions, visibleFacts } from "@/lib/content/loader";
import { evaluateBadges, type BadgeIconKind } from "@/lib/game/achievements";
import { VOCAL_ANIMAL_IDS } from "@/lib/game/animal-sfx";
import { findHabitat } from "@/lib/game/worlds";
import { currentProfile, DEFAULT_AUDIO_SETTINGS, useGameStore } from "@/lib/game/store";
import type { Animal } from "@/lib/game/types";
import { useHydrated } from "@/lib/game/useHydrated";
import { useSfx } from "@/lib/game/useSfx";
import { useSpeech } from "@/lib/game/useSpeech";

function BadgeIcon({ kind, className }: { kind: BadgeIconKind; className?: string }) {
  switch (kind) {
    case "sparkles":
      return <Sparkles className={className} />;
    case "waves":
      return <Waves className={className} />;
    case "trees":
      return <Trees className={className} />;
    case "droplets":
      return <Droplets className={className} />;
    case "compass":
      return <Compass className={className} />;
    case "crown":
      return <Crown className={className} />;
    default:
      return <Award className={className} />;
  }
}

export function KoleksiClient() {
  const hydrated = useHydrated();
  const profile = useGameStore(currentProfile);
  const audioSettings = useGameStore((state) => state.audio ?? DEFAULT_AUDIO_SETTINGS);
  const { speak, stop } = useSpeech();
  const { playAnimalCall } = useSfx(true, audioSettings.voiceVolume);
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);
  const [memoryOpen, setMemoryOpen] = useState(false);
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "owned" | "locked">("all");
  const [badgesOpen, setBadgesOpen] = useState(false);
  const [sizeRefId, setSizeRefId] = useState<SizeReference["id"]>("child");
  const regions = loadRegions();
  const collection = profile?.collection ?? {};
  const allAnimals = regions.flatMap((r) => loadRegionAnimals(r.id));
  const badges = evaluateBadges(collection);
  const earnedCount = badges.filter((b) => b.earned).length;
  const ownedTotal = Object.keys(collection).length;
  const lockedTotal = Math.max(0, allAnimals.length - ownedTotal);

  const closeModal = useCallback(() => {
    stop();
    setSelectedAnimal(null);
  }, [stop]);

  useEffect(() => {
    if (!selectedAnimal) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeModal();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedAnimal, closeModal]);

  const activeModalImage = selectedAnimal?.cardImageUrl;

  return (
    <main className="mx-auto min-h-full w-full max-w-md p-6 pb-10">
      <div className="mb-6 flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-1.5 text-lg font-bold">
          <ArrowLeft className="h-5 w-5" />
          <span>Kembali</span>
        </Link>
        <h1 className="text-2xl font-black">Koleksi</h1>
        <div className="flex items-center gap-2">
          {hydrated && profile ? (
            <button
              type="button"
              onClick={() => setMemoryOpen(true)}
              className="flex min-h-10 items-center gap-1.5 rounded-full border-2 border-ink bg-sun px-3 text-xs font-extrabold text-ink shadow-[0_3px_0_0_var(--color-ink)] active:translate-y-0.5"
            >
              <Gamepad2 className="h-4 w-4" />
              <span>Main Memori</span>
            </button>
          ) : null}
          <span className="text-lg font-bold">{hydrated ? Object.keys(collection).length : 0}</span>
        </div>
      </div>

      {hydrated && !profile ? (
        <p className="text-lg">Belum ada profil.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {hydrated && profile ? (
            <>
              <div className="rounded-3xl border-2 border-ink bg-white p-3.5 shadow-[0_3px_0_0_var(--color-ink)]">
                <button
                  type="button"
                  onClick={() => setBadgesOpen((open) => !open)}
                  className="flex w-full items-center justify-between text-left"
                >
                  <span className="flex items-center gap-2 text-sm font-black text-ink">
                    <Award className="h-4 w-4 text-sea" />
                    <span>
                      Stiker Pencapaian ({earnedCount}/{badges.length})
                    </span>
                  </span>
                  {badgesOpen ? (
                    <ChevronUp className="h-4 w-4 text-deep/70" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-deep/70" />
                  )}
                </button>
                {badgesOpen ? (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {badges.map((badge) => (
                      <div
                        key={badge.id}
                        className={`rounded-2xl border-2 p-2.5 ${
                          badge.earned
                            ? "border-ink bg-foam"
                            : "border-ink/20 bg-ink/5 opacity-65"
                        }`}
                      >
                        <div className="mb-1 flex items-center gap-1.5">
                          <BadgeIcon
                            kind={badge.icon}
                            className={`h-4 w-4 shrink-0 ${
                              badge.earned ? "text-coral" : "text-deep/50"
                            }`}
                          />
                          <p className="truncate text-xs font-black text-ink">{badge.title}</p>
                        </div>
                        <p className="text-[11px] leading-tight text-deep/75">
                          {badge.progress}/{badge.target} · {badge.description}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setRegionFilter("all")}
                    className={`rounded-full border-2 border-ink px-3 py-1 text-xs font-extrabold ${
                      regionFilter === "all" ? "bg-sea text-foam" : "bg-white text-ink"
                    }`}
                  >
                    Semua
                  </button>
                  {regions.map((region) => (
                    <button
                      key={region.id}
                      type="button"
                      onClick={() => setRegionFilter(region.id)}
                      className={`rounded-full border-2 border-ink px-3 py-1 text-xs font-extrabold ${
                        regionFilter === region.id ? "bg-sea text-foam" : "bg-white text-ink"
                      }`}
                    >
                      {region.name.replace(" Indonesia", "")}
                    </button>
                  ))}
                </div>
                <div className="flex gap-1.5">
                  {(
                    [
                      { id: "all", label: "Semua Status" },
                      { id: "owned", label: `Sudah (${ownedTotal})` },
                      { id: "locked", label: `Belum (${lockedTotal})` },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setStatusFilter(item.id)}
                      className={`rounded-full border border-ink px-2.5 py-0.5 text-[11px] font-bold ${
                        statusFilter === item.id ? "bg-sun text-ink" : "bg-white/80 text-deep/80"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : null}

          {regions
            .filter((region) => regionFilter === "all" || region.id === regionFilter)
            .map((region) => {
              const filteredAnimals = loadRegionAnimals(region.id).filter((animal) => {
                const owned = hydrated && Boolean(collection[animal.id]);
                if (statusFilter === "owned") return owned;
                if (statusFilter === "locked") return !owned;
                return true;
              });
              if (filteredAnimals.length === 0) return null;
              return (
                <section key={region.id}>
                  <p className="mb-2 text-base font-bold text-deep/70">{region.name}</p>
                  <div className="grid grid-cols-2 gap-3">
                    {filteredAnimals.map((animal) => {
                      const owned = hydrated && Boolean(collection[animal.id]);
                      return (
                        <button
                          key={animal.id}
                          type="button"
                          disabled={!owned}
                          onClick={() => {
                            if (!owned) return;
                            setSelectedAnimal(animal);
                            const first = animal.story?.[0]?.text ?? visibleFacts(animal)[0]?.text;
                            if (first) speak(first);
                          }}
                          className={`rounded-3xl border-2 border-ink p-3 text-left transition ${
                            owned
                              ? "bg-foam shadow-[0_4px_0_0_var(--color-ink)] active:translate-y-0.5"
                              : "bg-ink/5 opacity-90"
                          }`}
                        >
                          <div className="relative mb-2.5 aspect-[4/3] w-full overflow-hidden rounded-2xl border-2 border-ink bg-deep/15">
                            {animal.cardImageUrl ? (
                              <img
                                src={animal.cardImageUrl}
                                alt={owned ? animal.name : "Hewan belum ditemukan"}
                                className={`h-full w-full object-cover ${
                                  owned ? "" : "brightness-0 opacity-70"
                                }`}
                              />
                            ) : (
                              <div
                                className="h-full w-full"
                                style={{ background: owned ? animal.color : "var(--color-ink)" }}
                              />
                            )}
                            {!owned ? (
                              <span className="absolute right-2 bottom-2 grid h-7 w-7 place-items-center rounded-full border-2 border-ink bg-foam text-ink">
                                <HelpCircle className="h-4 w-4" />
                              </span>
                            ) : null}
                          </div>
                          <p className="text-base font-extrabold leading-tight text-ink">
                            {owned ? animal.name : "?"}
                          </p>
                          <p className="mt-1 flex items-center gap-1 text-xs font-bold leading-tight text-deep/75">
                            <span>{owned ? "Baca cerita" : "Belum ditemukan"}</span>
                            {owned ? <ArrowRight className="h-3.5 w-3.5" /> : null}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}
        </div>
      )}

      {selectedAnimal ? (
        <div
          className="fixed inset-0 z-40 grid place-items-center bg-ink/80 p-4"
          onClick={closeModal}
        >
          <div
            className="zoolynk-scroll max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-[2rem] border-2 border-ink bg-foam p-5 shadow-[0_8px_0_0_var(--color-ink)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="rounded-full border border-ink bg-sun/35 px-3 py-1 text-xs font-extrabold text-ink">
                {findHabitat(selectedAnimal.id, selectedAnimal.regionId)?.zoneName ?? selectedAnimal.group}
              </span>
              <button
                type="button"
                onClick={closeModal}
                className="flex min-h-10 items-center gap-1 rounded-full border-2 border-ink bg-white px-4 text-sm font-bold text-ink"
              >
                <X className="h-4 w-4" />
                <span>Tutup</span>
              </button>
            </div>

            {activeModalImage ? (
              <img
                src={activeModalImage}
                alt={selectedAnimal.name}
                className="mb-3 aspect-[4/3] w-full rounded-2xl border-2 border-ink object-cover"
              />
            ) : null}

            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-2xl font-black leading-tight text-ink">{selectedAnimal.name}</h2>
                <p className="mt-0.5 text-sm font-bold text-deep/75">{selectedAnimal.tagline}</p>
              </div>
              {VOCAL_ANIMAL_IDS.has(selectedAnimal.id) ? (
                <button
                  type="button"
                  onClick={() => playAnimalCall(selectedAnimal.id, 1.15)}
                  className="flex min-h-9 shrink-0 items-center gap-1 rounded-full border-2 border-ink bg-sun px-3 text-xs font-extrabold text-ink shadow-[0_2px_0_0_var(--color-ink)] active:translate-y-0.5"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Suara Hewan</span>
                </button>
              ) : null}
            </div>

            {(() => {
              const animalMeters = getAnimalRealMeters(selectedAnimal);
              const refItem =
                SIZE_REFERENCES.find((item) => item.id === sizeRefId) ?? SIZE_REFERENCES[0];
              const maxMeters = Math.max(animalMeters, refItem.meters);
              const animalPct = Math.max(6, Math.round((animalMeters / maxMeters) * 100));
              const refPct = Math.max(6, Math.round((refItem.meters / maxMeters) * 100));
              return (
                <div className="mt-4 rounded-2xl border-2 border-ink bg-white p-3.5">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-black text-ink">
                      <Ruler className="h-3.5 w-3.5 text-sea" />
                      <span>Seberapa Besar?</span>
                    </span>
                    <div className="flex gap-1">
                      {SIZE_REFERENCES.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSizeRefId(item.id)}
                          className={`rounded-full border border-ink px-2 py-0.5 text-[10px] font-extrabold ${
                            sizeRefId === item.id ? "bg-sea text-foam" : "bg-foam text-ink"
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5 text-xs font-bold">
                    <div>
                      <div className="mb-0.5 flex justify-between">
                        <span className="text-ink">{selectedAnimal.name}</span>
                        <span className="text-coral">{formatSizeLabel(animalMeters)}</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-ink/10">
                        <div
                          className="h-full rounded-full bg-coral transition-all"
                          style={{ width: `${animalPct}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="mb-0.5 flex justify-between">
                        <span className="text-deep/75">{refItem.label}</span>
                        <span className="text-sea">{formatSizeLabel(refItem.meters)}</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-ink/10">
                        <div
                          className="h-full rounded-full bg-sea transition-all"
                          style={{ width: `${refPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-deep/80">
                    {describeSizeComparison(animalMeters, refItem.meters, refItem.label)}
                  </p>
                </div>
              );
            })()}

            {selectedAnimal.story && selectedAnimal.story.length > 0 ? (
              <div className="mt-4 flex flex-col gap-2.5">
                <p className="text-sm font-extrabold text-ink">Cerita Hewan</p>
                {selectedAnimal.story.map((beat) => (
                  <div
                    key={beat.id}
                    className="rounded-2xl border-2 border-ink bg-white p-3"
                  >
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <p className="text-xs font-extrabold text-coral">{beat.title}</p>
                      <button
                        type="button"
                        onClick={() => speak(beat.text)}
                        className="flex items-center gap-1 rounded-full border border-ink bg-foam px-2.5 py-0.5 text-xs font-bold"
                      >
                        <Volume2 className="h-3 w-3" />
                        <span>Dengar</span>
                      </button>
                    </div>
                    <p className="text-sm leading-snug text-deep/90">{beat.text}</p>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="mt-4 flex flex-col gap-2">
              <p className="text-sm font-extrabold text-ink">Fakta Sains</p>
              {visibleFacts(selectedAnimal).map((fact) => (
                <p
                  key={fact.id}
                  className="rounded-2xl border border-ink/30 bg-white/80 p-3 text-sm text-deep/85"
                >
                  {fact.text}
                </p>
              ))}
            </div>

            <Link
              href={`/play?region=${selectedAnimal.regionId}`}
              onClick={() => stop()}
              className="mt-5 block"
            >
              <BigButton tone="sea" className="w-full text-base">
                Kunjungi di Peta
              </BigButton>
            </Link>
          </div>
        </div>
      ) : null}

      {memoryOpen && profile ? (
        <MemoryMatchModal
          animals={allAnimals}
          unlockedIds={new Set(Object.keys(collection))}
          age={profile.age}
          onSpeakUi={(text) => speak(text)}
          onClose={() => {
            stop();
            setMemoryOpen(false);
          }}
        />
      ) : null}
    </main>
  );
}
