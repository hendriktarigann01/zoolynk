/**
 * Purpose: Parent area — profile CRUD, play-time limit, skill reset, PIN gate (PRD §6, §7, §12).
 * Caller: src/app/orang-tua/page.tsx
 * Dependencies: useGameStore, BigButton, useHydrated
 * Main Exports: ParentClient
 * Side Effects: writes to localStorage via store.
 */

"use client";

import { useState } from "react";
import Link from "next/link";
import { BigButton } from "@/components/ui/BigButton";
import { AVATARS } from "@/lib/game/profiles";
import { avatarGlyph } from "@/lib/game/avatar";
import { REMINDER_MAX, REMINDER_MIN, useGameStore } from "@/lib/game/store";
import { useHydrated } from "@/lib/game/useHydrated";
import type { Skill } from "@/lib/game/types";

const SKILL_LABELS: Record<Skill, string> = {
  search: "Mencari",
  hearing: "Mendengar",
  matching: "Mencocokkan",
  recognizing: "Mengenali",
  observing: "Mengamati",
};

export function ParentClient() {
  const hydrated = useHydrated();
  const profiles = useGameStore((state) => state.profiles);
  const activeProfileId = useGameStore((state) => state.activeProfileId);
  const parentPin = useGameStore((state) => state.parentPin);
  const addProfile = useGameStore((state) => state.addProfile);
  const deleteProfile = useGameStore((state) => state.deleteProfile);
  const setReminderMinutes = useGameStore((state) => state.setReminderMinutes);
  const resetSkill = useGameStore((state) => state.resetSkill);
  const setParentPin = useGameStore((state) => state.setParentPin);

  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [newPin, setNewPin] = useState("");
  const [pinError, setPinError] = useState(false);
  const [nickname, setNickname] = useState("");
  const [age, setAge] = useState(5);
  const [avatar, setAvatar] = useState<string>(AVATARS[0]);

  if (!hydrated) return <main className="h-full" />;

  const needsPin = parentPin !== null && !unlocked;

  function submitPin() {
    if (pinInput === parentPin) {
      setUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
    setPinInput("");
  }

  const active = profiles.find((profile) => profile.id === activeProfileId) ?? profiles[0];

  return (
    <main className="mx-auto min-h-full w-full max-w-md p-6 pb-16">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/" className="text-lg font-bold">
          ← Kembali
        </Link>
        <h1 className="text-2xl font-black">Orang tua</h1>
        <span className="w-16" />
      </div>

      {needsPin ? (
        <section className="rounded-3xl border-2 border-ink bg-white p-5">
          <p className="mb-3 text-lg font-bold">Masukkan PIN</p>
          <input
            type="password"
            inputMode="numeric"
            value={pinInput}
            onChange={(event) => setPinInput(event.target.value.replace(/\D/g, "").slice(0, 4))}
            placeholder="PIN 4 angka"
            className="mb-3 w-full rounded-2xl border-2 border-ink px-4 py-3 text-2xl"
          />
          {pinError ? <p className="mb-3 text-base font-bold text-coral">PIN salah</p> : null}
          <BigButton tone="sea" className="w-full" onClick={submitPin}>
            Buka
          </BigButton>
        </section>
      ) : (
        <>
          {parentPin === null ? (
            <p className="mb-4 rounded-3xl border-2 border-ink bg-white p-4 text-base text-deep/80">
              Belum ada PIN. Buat PIN 4 angka agar pengaturan ini terkunci.
            </p>
          ) : null}

          <section className="mb-6">
            <h2 className="mb-3 text-xl font-bold">Anak</h2>
            <div className="flex flex-col gap-3">
              {profiles.map((profile) => (
                <div
                  key={profile.id}
                  className={`rounded-3xl border-2 border-ink p-4 ${profile.id === active?.id ? "bg-foam" : "bg-white"}`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-bold">
                      {avatarGlyph(profile.avatar)} {profile.nickname}
                    </p>
                    <button
                      type="button"
                      className="min-h-10 rounded-full border-2 border-ink px-4 text-base font-bold"
                      onClick={() => {
                        if (window.confirm(`Hapus profil ${profile.nickname} beserta semua progresnya?`)) {
                          deleteProfile(profile.id);
                        }
                      }}
                    >
                      Hapus
                    </button>
                  </div>
                  <p className="mt-1 text-base text-deep/70">
                    Umur {profile.age} · level {profile.level}
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {(Object.keys(SKILL_LABELS) as Skill[]).map((skill) => (
                      <button
                        key={skill}
                        type="button"
                        className="min-h-10 rounded-2xl border-2 border-ink/40 px-3 text-sm font-bold"
                        onClick={() => resetSkill(profile.id, skill)}
                      >
                        Reset {SKILL_LABELS[skill]}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-6 rounded-3xl border-2 border-ink bg-white p-5">
            <h2 className="mb-3 text-xl font-bold">Tambah anak</h2>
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
                  className="h-12 w-12 rounded-full border-2 border-ink bg-white text-xl font-bold shadow-[0_3px_0_0_var(--color-ink)]"
                  onClick={() => setAge((value) => Math.max(3, value - 1))}
                >
                  −
                </button>
                <span className="w-24 text-center text-lg font-bold tabular-nums">{age} tahun</span>
                <button
                  type="button"
                  aria-label="Tambah umur"
                  className="h-12 w-12 rounded-full border-2 border-ink bg-white text-xl font-bold shadow-[0_3px_0_0_var(--color-ink)]"
                  onClick={() => setAge((value) => Math.min(12, value + 1))}
                >
                  +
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
                  className={`grid h-12 place-items-center rounded-full border-2 border-ink text-2xl ${
                    avatar === item ? "bg-coral text-ink" : "bg-white text-ink"
                  }`}
                >
                  {avatarGlyph(item)}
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

          <section className="rounded-3xl border-2 border-ink bg-white p-5">
            <h2 className="mb-2 text-xl font-bold">PIN</h2>
            {parentPin === null ? (
              <div className="flex flex-col gap-3">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="PIN 4 angka"
                  value={newPin}
                  onChange={(event) => setNewPin(event.target.value.replace(/\D/g, "").slice(0, 4))}
                  className="w-full rounded-2xl border-2 border-ink px-4 py-3 text-2xl"
                />
                <BigButton
                  tone="sea"
                  className="w-full"
                  onClick={() => {
                    if (newPin.length !== 4) return;
                    setParentPin(newPin);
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
        </>
      )}
    </main>
  );
}
