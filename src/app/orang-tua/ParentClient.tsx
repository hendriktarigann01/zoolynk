/**
 * Purpose: Parent area — learning summary, profile CRUD, play-time limit, skill reset, PIN & account controls (PRD §6, §7, §12).
 * Caller: src/app/orang-tua/page.tsx
 * Dependencies: useGameStore, BigButton, useHydrated, loader, supabase/browser, supabase/config
 * Main Exports: ParentClient
 * Side Effects: writes to localStorage and Supabase Auth/API when configured.
 */

"use client";

import { ArrowLeft, Award, BarChart3, HelpCircle, Lock, MessageCircle, Minus, Plus, RotateCcw, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BigButton } from "@/components/ui/BigButton";
import { DevCredit } from "@/components/ui/DevCredit";
import { GuideModal } from "@/components/ui/GuideModal";
import { KidAvatar } from "@/components/ui/KidAvatar";
import { PageLoader } from "@/components/ui/PageLoader";
import { PinDotsInput } from "@/components/ui/PinDotsInput";
import { loadRegionAnimals, loadRegions } from "@/lib/content/loader";
import { buildParentInsights } from "@/lib/game/parent-insights";
import { AVATARS } from "@/lib/game/profiles";
import { REMINDER_MAX, REMINDER_MIN, useGameStore } from "@/lib/game/store";
import { useHydrated } from "@/lib/game/useHydrated";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { migrateGuestToAccount } from "@/lib/game/sync";
import type { Animal, Skill } from "@/lib/game/types";

const SKILL_LABELS: Record<Skill, string> = {
  search: "Mencari",
  hearing: "Mendengar",
  matching: "Mencocokkan",
  recognizing: "Mengenali",
  observing: "Mengamati",
};

const ADULT_CHALLENGES = [
  { q: "6 × 4", a: "24" },
  { q: "7 × 3", a: "21" },
  { q: "8 × 4", a: "32" },
  { q: "9 × 3", a: "27" },
] as const;

interface AdultGateCardProps {
  title: string;
  description: string;
  question: string;
  answer: string;
  error: boolean;
  submitLabel: string;
  inputAriaLabel: string;
  onChangeAnswer: (digits: string) => void;
  onSubmit: () => void;
  onCancel?: () => void;
}

function AdultGateCard({
  title,
  description,
  question,
  answer,
  error,
  submitLabel,
  inputAriaLabel,
  onChangeAnswer,
  onSubmit,
  onCancel,
}: AdultGateCardProps) {
  return (
    <section className="rounded-3xl border-2 border-ink bg-white p-5 shadow-[0_6px_0_0_var(--color-ink)]">
      <p className="mb-1 text-lg font-extrabold text-ink">{title}</p>
      <p className="mb-4 text-sm font-medium leading-relaxed text-deep/80">{description}</p>
      <p className="mb-3 rounded-2xl border border-ink/20 bg-foam py-3 text-center text-2xl font-extrabold text-ink">
        {question} = ?
      </p>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={answer}
        onChange={(event) => onChangeAnswer(event.target.value.replace(/\D/g, "").slice(0, 3))}
        placeholder="Jawaban"
        aria-label={inputAriaLabel}
        className="mb-3 w-full rounded-2xl border-2 border-ink px-4 py-3 text-center text-2xl font-bold"
      />
      {error ? (
        <p className="mb-3 text-sm font-bold text-coral">Jawaban belum tepat, coba lagi.</p>
      ) : null}
      <div className="flex flex-col gap-2">
        <BigButton tone="sea" className="w-full" onClick={onSubmit}>
          {submitLabel}
        </BigButton>
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="min-h-10 text-center text-sm font-bold text-deep/75 underline"
          >
            Kembali ke PIN
          </button>
        ) : null}
      </div>
    </section>
  );
}

export function ParentClient() {
  const router = useRouter();
  const hydrated = useHydrated();
  const configured = isSupabaseConfigured();
  const profiles = useGameStore((state) => state.profiles);
  const activeProfileId = useGameStore((state) => state.activeProfileId);
  const parentPin = useGameStore((state) => state.parentPin);
  const addProfile = useGameStore((state) => state.addProfile);
  const deleteProfile = useGameStore((state) => state.deleteProfile);
  const setReminderMinutes = useGameStore((state) => state.setReminderMinutes);
  const resetSkill = useGameStore((state) => state.resetSkill);
  const setParentPin = useGameStore((state) => state.setParentPin);
  const resetAll = useGameStore((state) => state.resetAll);

  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [newPin, setNewPin] = useState("");
  const [pinError, setPinError] = useState(false);
  const [wrongPinAttempts, setWrongPinAttempts] = useState(0);
  const [pinCooldownUntil, setPinCooldownUntil] = useState(0);
  const [cooldownLeftSec, setCooldownLeftSec] = useState(0);
  const [recoveringPin, setRecoveringPin] = useState(false);
  const [nickname, setNickname] = useState("");
  const [age, setAge] = useState(5);
  const [avatar, setAvatar] = useState<string>(AVATARS[0]);
  const [parentEmail, setParentEmail] = useState<string | null>(null);
  const [verifiedBanner] = useState(
    () =>
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("verified") === "1",
  );
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [showDeleteAccount, setShowDeleteAccount] = useState(false);
  const [adultVerified, setAdultVerified] = useState(() => verifiedBanner);
  const [adultChallenge] = useState(
    () => ADULT_CHALLENGES[Math.floor(Math.random() * ADULT_CHALLENGES.length)],
  );
  const [adultAnswer, setAdultAnswer] = useState("");
  const [adultError, setAdultError] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const syncedOnMountRef = useRef(false);

  const regions = useMemo(() => loadRegions(), []);
  const animalsByRegion = useMemo(() => {
    const map: Record<string, Animal[]> = {};
    for (const region of regions) {
      map[region.id] = loadRegionAnimals(region.id);
    }
    return map;
  }, [regions]);
  const totalAnimals = useMemo(
    () => regions.reduce((sum, region) => sum + (animalsByRegion[region.id]?.length ?? 0), 0),
    [regions, animalsByRegion],
  );

  useEffect(() => {
    if (!verifiedBanner) return;
    const search = new URLSearchParams(window.location.search);
    if (!search.has("verified")) return;
    search.delete("verified");
    const cleanQuery = search.toString();
    window.history.replaceState(null, "", cleanQuery ? `/orang-tua?${cleanQuery}` : "/orang-tua");
  }, [verifiedBanner]);

  useEffect(() => {
    if (!configured) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    void supabase.auth.getUser().then(({ data }) => {
      const email = data.user?.email ?? null;
      setParentEmail(email);
      if (email && !syncedOnMountRef.current) {
        syncedOnMountRef.current = true;
        const state = useGameStore.getState();
        const guest =
          state.profiles.find((p) => p.id === state.activeProfileId) ?? state.profiles[0];
        if (guest) {
          void migrateGuestToAccount(guest);
        }
      }
    });
  }, [configured]);

  useEffect(() => {
    if (pinCooldownUntil <= Date.now()) return;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((pinCooldownUntil - Date.now()) / 1000));
      setCooldownLeftSec(remaining);
      if (remaining <= 0) {
        window.clearInterval(timer);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [pinCooldownUntil]);

  if (!hydrated) return <PageLoader label="Memuat area orang tua..." />;

  const needsPin = parentPin !== null && !unlocked;
  const needsAdultGate = parentPin === null && !adultVerified;

  function submitPin() {
    if (Date.now() < pinCooldownUntil) return;
    if (pinInput === parentPin) {
      setUnlocked(true);
      setPinError(false);
      setWrongPinAttempts(0);
    } else {
      setPinError(true);
      const nextAttempts = wrongPinAttempts + 1;
      if (nextAttempts >= 3) {
        setPinCooldownUntil(Date.now() + 15_000);
        setCooldownLeftSec(15);
        setWrongPinAttempts(0);
      } else {
        setWrongPinAttempts(nextAttempts);
      }
    }
    setPinInput("");
  }

  function submitAdultGate() {
    if (adultAnswer.trim() === adultChallenge.a) {
      if (recoveringPin) {
        setParentPin(null);
        setUnlocked(true);
        setRecoveringPin(false);
        setPinError(false);
        setWrongPinAttempts(0);
        setPinCooldownUntil(0);
        setCooldownLeftSec(0);
      }
      setAdultVerified(true);
      setAdultError(false);
    } else {
      setAdultError(true);
    }
    setAdultAnswer("");
  }

  async function handleSignOut() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setParentEmail(null);
    router.push("/");
  }

  async function handleDeleteAccount() {
    if (deletePassword.length < 6) {
      setDeleteError("Masukkan kata sandi (min. 6 karakter).");
      return;
    }
    setDeleteError("");
    const res = await fetch("/api/parent/profile", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: deletePassword, target: "account" }),
    });
    if (!res.ok) {
      setDeleteError("Verifikasi kata sandi gagal.");
      return;
    }
    resetAll();
    const supabase = createSupabaseBrowserClient();
    if (supabase) await supabase.auth.signOut();
    router.push("/");
  }

  const active = profiles.find((profile) => profile.id === activeProfileId) ?? profiles[0];

  return (
    <main className="mx-auto min-h-full w-full max-w-md p-6 pb-16">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-1.5 type-subhead">
          <ArrowLeft className="h-5 w-5" />
          <span>Kembali</span>
        </Link>
        <h1 className="type-heading">Orang tua</h1>
        <button
          type="button"
          onClick={() => setGuideOpen(true)}
          className="flex min-h-10 items-center gap-1 rounded-full border-2 border-ink bg-white px-3 type-caption text-ink"
        >
          <HelpCircle className="h-4 w-4 text-sea" />
          <span>Panduan</span>
        </button>
      </div>

      {verifiedBanner ? (
        <p className="mb-4 rounded-3xl border-2 border-ink bg-foam p-4 text-sm font-bold text-leaf">
          Email berhasil dikonfirmasi! Akun orang tua Anda sudah aktif.
        </p>
      ) : null}

      {needsPin ? (
        recoveringPin ? (
          <AdultGateCard
            title="Reset PIN Orang Tua"
            description="Jawab hitungan singkat berikut untuk membuka area orang tua dan mengatur PIN baru."
            question={adultChallenge.q}
            answer={adultAnswer}
            error={adultError}
            submitLabel="Reset PIN & Buka"
            inputAriaLabel="Jawaban verifikasi reset PIN"
            onChangeAnswer={setAdultAnswer}
            onSubmit={submitAdultGate}
            onCancel={() => {
              setRecoveringPin(false);
              setAdultError(false);
              setAdultAnswer("");
            }}
          />
        ) : (
          <section className="rounded-3xl border-2 border-ink bg-white p-5">
            <p className="mb-3 text-lg font-bold">Masukkan PIN</p>
            <div className="mb-3">
              <PinDotsInput
                value={pinInput}
                onChange={setPinInput}
                placeholder="PIN 4 angka"
                ariaLabel="Masukkan PIN 4 angka"
                disabled={cooldownLeftSec > 0}
              />
            </div>
            {cooldownLeftSec > 0 ? (
              <p className="mb-3 text-sm font-bold text-coral">
                Terlalu banyak percobaan. Tunggu {cooldownLeftSec} detik.
              </p>
            ) : pinError ? (
              <p className="mb-3 text-base font-bold text-coral">PIN salah</p>
            ) : null}
            <BigButton
              tone="sea"
              className="w-full"
              onClick={submitPin}
              disabled={cooldownLeftSec > 0}
            >
              Buka
            </BigButton>
            <button
              type="button"
              onClick={() => {
                setRecoveringPin(true);
                setAdultError(false);
              }}
              className="mt-3 w-full min-h-10 text-center text-sm font-bold text-deep/75 underline"
            >
              Lupa PIN?
            </button>
          </section>
        )
      ) : needsAdultGate ? (
        <AdultGateCard
          title="Verifikasi Orang Tua"
          description="Area ini khusus orang tua/wali. Jawab hitungan singkat di bawah untuk masuk, lalu buat PIN 4 angka agar pengaturan terkunci."
          question={adultChallenge.q}
          answer={adultAnswer}
          error={adultError}
          submitLabel="Buka Area Orang Tua"
          inputAriaLabel="Jawaban verifikasi orang tua"
          onChangeAnswer={setAdultAnswer}
          onSubmit={submitAdultGate}
        />
      ) : (
        <>
          {configured && !parentEmail ? (
            <section className="mb-6 rounded-3xl border-2 border-ink bg-white p-5">
              <p className="mb-3 text-base font-bold text-deep/80">
                Simpan progres anak di akun orang tua
              </p>
              <div className="grid grid-cols-2 gap-3">
                <BigButton tone="sea" onClick={() => router.push("/masuk?next=/orang-tua")}>
                  Masuk
                </BigButton>
                <BigButton tone="plain" onClick={() => router.push("/daftar")}>
                  Daftar
                </BigButton>
              </div>
            </section>
          ) : null}

          {parentPin === null ? (
            <p className="mb-4 rounded-3xl border-2 border-ink bg-white p-4 text-base text-deep/80">
              Belum ada PIN. Buat PIN 4 angka agar pengaturan ini terkunci.
            </p>
          ) : null}

          <section className="mb-6">
            <h2 className="mb-3 type-title">Anak</h2>
            <div className="flex flex-col gap-3">
              {profiles.map((profile) => {
                const collectedCount = Object.keys(profile.collection).length;
                const playMinutes = Math.round(profile.session.playMs / 60000);
                return (
                  <div
                    key={profile.id}
                    className={`rounded-3xl border-2 border-ink p-4 ${profile.id === active?.id ? "bg-foam" : "bg-white"}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <KidAvatar name={profile.avatar} size="md" />
                        <p className="text-lg font-bold">{profile.nickname}</p>
                      </div>
                      <button
                        type="button"
                        className="flex min-h-10 items-center gap-1.5 rounded-full border-2 border-ink px-4 text-sm font-bold"
                        onClick={() => {
                          if (
                            window.confirm(
                              `Hapus profil ${profile.nickname} beserta semua progresnya?`,
                            )
                          ) {
                            deleteProfile(profile.id);
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                        <span>Hapus</span>
                      </button>
                    </div>
                    <p className="mt-1 text-base text-deep/80">
                      Umur {profile.age} · {collectedCount} / {totalAnimals} hewan · {playMinutes}{" "}
                      menit
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {(Object.keys(SKILL_LABELS) as Skill[]).map((skill) => {
                        const skillLevel = profile.skills[skill]?.level ?? profile.level;
                        return (
                          <button
                            key={skill}
                            type="button"
                            className="flex min-h-10 items-center justify-center gap-1.5 rounded-2xl border-2 border-ink/40 px-3 text-sm font-bold"
                            onClick={() => resetSkill(profile.id, skill)}
                          >
                            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              Reset {SKILL_LABELS[skill]} · Lv {skillLevel}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="mb-6 rounded-3xl border-2 border-ink bg-white p-5">
            <h2 className="mb-3 type-title">Tambah anak</h2>
            <input
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
              placeholder="Nama panggilan"
              maxLength={12}
              className="mb-3 w-full rounded-2xl border-2 border-ink px-4 py-3 text-lg"
            />
            <div className="mb-4 flex items-center justify-between gap-3">
              <span className="text-base font-bold">Umur</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Kurangi umur"
                  className="grid h-12 w-12 place-items-center rounded-full border-2 border-ink bg-white font-bold shadow-[0_3px_0_0_var(--color-ink)]"
                  onClick={() => setAge((value) => Math.max(3, value - 1))}
                >
                  <Minus className="h-5 w-5" />
                </button>
                <span className="w-24 text-center text-lg font-bold tabular-nums">{age} tahun</span>
                <button
                  type="button"
                  aria-label="Tambah umur"
                  className="grid h-12 w-12 place-items-center rounded-full border-2 border-ink bg-white font-bold shadow-[0_3px_0_0_var(--color-ink)]"
                  onClick={() => setAge((value) => Math.min(12, value + 1))}
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="mb-4 grid grid-cols-6 gap-2">
              {AVATARS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setAvatar(item)}
                  aria-label={item}
                  className={`grid h-13 place-items-center rounded-2xl border-2 border-ink transition ${
                    avatar === item
                      ? "bg-coral ring-2 ring-ink ring-offset-1"
                      : "bg-white hover:bg-foam"
                  }`}
                >
                  <KidAvatar name={item} size="sm" />
                </button>
              ))}
            </div>
            <BigButton
              tone="sea"
              className="w-full"
              onClick={() => {
                if (!nickname.trim()) return;
                addProfile({ nickname, avatar, age: Math.min(12, Math.max(3, age)) });
                setNickname("");
              }}
            >
              Tambah
            </BigButton>
          </section>

          {active ? (() => {
            const insights = buildParentInsights(active, regions, animalsByRegion);
            return (
              <section className="mb-6 rounded-3xl border-2 border-ink bg-white p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 type-title">
                    <BarChart3 className="h-5 w-5 text-sea" />
                    <span>Laporan Belajar</span>
                  </h2>
                  <span className="rounded-full border border-ink bg-foam px-2.5 py-0.5 text-xs font-extrabold text-ink">
                    Profil: {active.nickname}
                  </span>
                </div>

                <div className="mb-4 flex flex-wrap gap-2 text-xs font-extrabold">
                  <span className="inline-flex items-center gap-1 rounded-full border border-ink bg-sun/40 px-2.5 py-1 text-ink">
                    <Award className="h-3.5 w-3.5 text-coral" />
                    <span>
                      {insights.badgesEarned}/{insights.badgesTotal} lencana
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-ink bg-foam px-2.5 py-1 text-ink">
                    <Sparkles className="h-3.5 w-3.5 text-sea" />
                    <span>
                      {insights.dailyGoal.doneToday}/{insights.dailyGoal.target} satwa hari ini
                    </span>
                  </span>
                </div>

                <div className="mb-4">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-ink">Minat Bioma</p>
                    {insights.favoriteBiome ? (
                      <span className="text-xs font-bold text-sea">
                        Favorit: {insights.favoriteBiome.name}
                      </span>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    {insights.biomeStats.map((biome) => (
                      <div key={biome.id} className="text-xs font-bold">
                        <div className="mb-0.5 flex justify-between text-deep/80">
                          <span>{biome.name}</span>
                          <span>
                            {biome.collected}/{biome.total}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-ink/10">
                          <div
                            className="h-full rounded-full bg-sea transition-all"
                            style={{ width: `${biome.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-ink">Perkembangan Latihan</p>
                    <span
                      className={`text-xs font-bold ${
                        insights.hasPracticedData ? "text-leaf" : "text-deep/60"
                      }`}
                    >
                      {insights.hasPracticedData
                        ? `Paling sering: ${insights.strongestSkill.label}`
                        : "Belum ada misi selesai"}
                    </span>
                  </div>
                  <p className="mb-2 text-xs font-medium text-deep/65">
                    Level tantangan awal Lv {insights.startingLevel} (sesuai umur anak) dan naik
                    bertahap seiring latihan.
                  </p>
                  <div className="space-y-2">
                    {insights.skillRows.map((row) => (
                      <div key={row.skill} className="flex items-center gap-2 type-caption">
                        <span className="w-24 shrink-0 text-deep/80">{row.label}</span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink/10">
                          <div
                            className="h-full rounded-full bg-leaf transition-all"
                            style={{ width: `${row.pct}%` }}
                          />
                        </div>
                        <span className="w-24 text-right text-ink">
                          {row.practiced}× · Lv {row.level}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-sm font-extrabold text-ink">
                    <MessageCircle className="h-4 w-4 text-coral" />
                    <span>Ide Obrolan di Rumah</span>
                  </p>
                  <div className="space-y-2">
                    {insights.conversationStarters.map((prompt, idx) => (
                      <p
                        key={idx}
                        className="rounded-2xl border border-ink/20 bg-foam p-2.5 text-xs leading-relaxed text-deep/85"
                      >
                        {prompt}
                      </p>
                    ))}
                  </div>
                </div>
              </section>
            );
          })() : null}

          {active ? (
            <section className="mb-6 rounded-3xl border-2 border-ink bg-white p-5">
              <h2 className="mb-2 text-xl font-bold">Waktu bermain</h2>
              <p className="mb-3 text-base text-deep/70">
                {active.nickname} · jeda {active.session.reminderMinutes} menit · total{" "}
                {Math.round(active.session.playMs / 60000)} menit
              </p>
              <input
                type="range"
                min={REMINDER_MIN}
                max={REMINDER_MAX}
                step={5}
                value={active.session.reminderMinutes}
                onChange={(event) => setReminderMinutes(Number(event.target.value))}
                className="w-full"
              />
            </section>
          ) : null}

          <section className="mb-6 rounded-3xl border-2 border-ink bg-white p-5">
            <h2 className="mb-2 flex items-center gap-2 text-xl font-bold">
              <Lock className="h-5 w-5" />
              <span>PIN</span>
            </h2>

          {parentPin === null ? (
              <div className="flex flex-col gap-3">
                <PinDotsInput
                  value={newPin}
                  onChange={setNewPin}
                  placeholder="PIN 4 angka"
                  ariaLabel="Buat PIN 4 angka"
                />
                <BigButton
                  tone="sea"
                  className="w-full"
                  onClick={() => {
                    if (newPin.length !== 4) return;
                    setParentPin(newPin);
                    setUnlocked(true);
                    setNewPin("");
                  }}
                >
                  Buat PIN
                </BigButton>
              </div>
            ) : (
              <BigButton
                tone="plain"
                className="w-full"
                onClick={() => {
                  setParentPin(null);
                  setUnlocked(false);
                }}
              >
                Hapus PIN
              </BigButton>
            )}
          </section>

          {parentEmail ? (
            <section className="rounded-3xl border-2 border-ink bg-white p-5">
              <h2 className="mb-1 text-xl font-bold">Akun</h2>
              <p className="mb-4 text-sm text-deep/75">{parentEmail}</p>
              <div className="flex flex-col gap-3">
                <BigButton tone="plain" className="w-full" onClick={handleSignOut}>
                  Keluar
                </BigButton>
                <BigButton
                  tone="coral"
                  className="w-full"
                  onClick={() => setShowDeleteAccount((prev) => !prev)}
                >
                  Hapus akun
                </BigButton>
                {showDeleteAccount ? (
                  <div className="flex flex-col gap-2 pt-2">
                    <input
                      type="password"
                      value={deletePassword}
                      onChange={(event) => setDeletePassword(event.target.value)}
                      placeholder="Konfirmasi kata sandi"
                      className="w-full rounded-2xl border-2 border-ink px-4 py-3 text-base"
                    />
                    {deleteError ? (
                      <p className="text-sm font-bold text-coral">{deleteError}</p>
                    ) : null}
                    <BigButton tone="ink" className="w-full" onClick={handleDeleteAccount}>
                      Konfirmasi hapus
                    </BigButton>
                  </div>
                ) : null}
              </div>
            </section>
          ) : null}
          <DevCredit variant="card" />
        </>
      )}
      <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </main>
  );
}
