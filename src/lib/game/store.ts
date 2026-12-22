/**
 * Purpose: Local store for Opsi B — multi child profiles, per-profile progress,
 *          parent PIN gate, break timer and play-time accounting.
 * Caller: pages, components, hooks.
 * Dependencies: zustand, ./types, ./adaptation, ./profiles
 * Main Exports: useGameStore, currentProfile, skillsOf.
 * Side Effects: reads/writes localStorage via zustand persist.
 */

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { applyOutcome } from "./adaptation";
import { createProfile, emptySkills } from "./profiles";
import type { GameState, Level, MissionOutcome, ProfileState, RootState, Skill } from "./types";

export const STORAGE_KEY = "zoolynk.state.v2";
export const LEGACY_KEY = "zoolynk.state.v1";
export const DEFAULT_REMINDER_MINUTES = 20;
export const REMINDER_MIN = 10;
export const REMINDER_MAX = 60;

function clampReminder(minutes: number): number {
  return Math.min(REMINDER_MAX, Math.max(REMINDER_MIN, Math.round(minutes)));
}

function migrateLegacy(): RootState | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(LEGACY_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { state?: GameState };
    if (!parsed.state) return null;
    const old = parsed.state;
    const profile = createProfile({ nickname: "Anak", avatar: "bintang", age: old.age ?? 5 });
    profile.level = old.level ?? profile.level;
    profile.collection = old.collection ?? {};
    profile.favorites = old.favorites ?? profile.favorites;
    if (old.skills) profile.skills = old.skills;
    return { profiles: [profile], activeProfileId: profile.id, parentPin: null };
  } catch {
    return null;
  }
}

function updateActive(profiles: ProfileState[], activeId: string, update: (p: ProfileState) => ProfileState) {
  return profiles.map((profile) => (profile.id === activeId ? update(profile) : profile));
}

interface GameStore extends RootState {
  addProfile: (input: { nickname: string; avatar: string; age: number }) => void;
  updateProfile: (id: string, patch: Partial<{ nickname: string; avatar: string; age: number }>) => void;
  deleteProfile: (id: string) => void;
  setActiveProfile: (id: string) => void;
  setAge: (age: number) => void;
  setReminderMinutes: (minutes: number) => void;
  selectRegion: (regionId: string) => void;
  recordOutcome: (outcome: MissionOutcome) => void;
  resetSkill: (profileId: string, skill: Skill) => void;
  addPlayMs: (ms: number) => void;
  markBreak: () => void;
  startSession: () => void;
  setParentPin: (pin: string | null) => void;
  resetAll: () => void;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      profiles: [],
      activeProfileId: "",
      parentPin: null,

      addProfile: (input) =>
        set((state) => {
          const profile = createProfile(input);
          return {
            profiles: [...state.profiles, profile],
            activeProfileId: state.activeProfileId || profile.id,
          };
        }),

      updateProfile: (id, patch) =>
        set((state) => ({
          profiles: state.profiles.map((profile) =>
            profile.id === id
              ? {
                  ...profile,
                  ...patch,
                  ...(typeof patch.age === "number"
                    ? { level: ageToLevel(patch.age), skills: emptySkills(ageToLevel(patch.age)) }
                    : {}),
                }
              : profile,
          ),
        })),

      deleteProfile: (id) =>
        set((state) => {
          const profiles = state.profiles.filter((profile) => profile.id !== id);
          return {
            profiles,
            activeProfileId:
              state.activeProfileId === id ? (profiles[0]?.id ?? "") : state.activeProfileId,
          };
        }),

      setActiveProfile: (id) => set({ activeProfileId: id }),

      setAge: (age) =>
        set((state) => ({
          profiles: updateActive(state.profiles, state.activeProfileId, (profile) => ({
            ...profile,
            age,
            level: ageToLevel(age),
            skills: emptySkills(ageToLevel(age)),
          })),
        })),

      setReminderMinutes: (minutes) =>
        set((state) => ({
          profiles: updateActive(state.profiles, state.activeProfileId, (profile) => ({
            ...profile,
            session: { ...profile.session, reminderMinutes: clampReminder(minutes) },
          })),
        })),

      selectRegion: (regionId) =>
        set((state) => ({
          profiles: updateActive(state.profiles, state.activeProfileId, (profile) => ({
            ...profile,
            favorites: {
              ...profile.favorites,
              regions: {
                ...profile.favorites.regions,
                [regionId]: (profile.favorites.regions[regionId] ?? 0) + 1,
              },
            },
          })),
        })),

      recordOutcome: (outcome) =>
        set((state) => ({
          profiles: updateActive(state.profiles, state.activeProfileId, (profile) => {
            const current = profile.skills[outcome.skill] ?? {
              level: profile.level,
              streakSuccess: 0,
              streakFail: 0,
            };
            const nextSkill = applyOutcome(current, outcome);
            const previous = profile.collection[outcome.animalId];
            return {
              ...profile,
              skills: { ...profile.skills, [outcome.skill]: nextSkill },
              collection: outcome.passed
                ? {
                    ...profile.collection,
                    [outcome.animalId]: {
                      animalId: outcome.animalId,
                      regionId: outcome.regionId,
                      completedAt: new Date().toISOString(),
                      attempts: (previous?.attempts ?? 0) + 1,
                    },
                  }
                : profile.collection,
              favorites: {
                ...profile.favorites,
                animals: {
                  ...profile.favorites.animals,
                  [outcome.animalId]: (profile.favorites.animals[outcome.animalId] ?? 0) + 1,
                },
              },
            };
          }),
        })),

      resetSkill: (profileId, skill) =>
        set((state) => ({
          profiles: state.profiles.map((profile) =>
            profile.id === profileId
              ? {
                  ...profile,
                  skills: {
                    ...profile.skills,
                    [skill]: { level: profile.level, streakSuccess: 0, streakFail: 0 },
                  },
                }
              : profile,
          ),
        })),

      addPlayMs: (ms) =>
        set((state) => ({
          profiles: updateActive(state.profiles, state.activeProfileId, (profile) => ({
            ...profile,
            session: { ...profile.session, playMs: profile.session.playMs + ms },
          })),
        })),

      markBreak: () =>
        set((state) => ({
          profiles: updateActive(state.profiles, state.activeProfileId, (profile) => ({
            ...profile,
            session: { ...profile.session, lastBreakAt: Date.now(), startedAt: Date.now() },
          })),
        })),

      startSession: () =>
        set((state) => ({
          profiles: updateActive(state.profiles, state.activeProfileId, (profile) => ({
            ...profile,
            session: { ...profile.session, startedAt: Date.now() },
          })),
        })),

      setParentPin: (pin) => set({ parentPin: pin }),

      resetAll: () => set({ profiles: [], activeProfileId: "", parentPin: null }),
    }),
    {
      name: STORAGE_KEY,
      version: 2,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted, version) => {
        if (version < 2) {
          const legacy = migrateLegacy();
          if (legacy) return legacy as unknown as GameStore;
        }
        return persisted as GameStore;
      },
    },
  ),
);

export function ageToLevel(age: number): Level {
  if (age <= 4) return 1;
  if (age <= 6) return 2;
  return 3;
}

export function currentProfile(state: RootState): ProfileState | null {
  return state.profiles.find((profile) => profile.id === state.activeProfileId) ?? null;
}

export function skillsOf(profile: ProfileState | null, skill: Skill, fallback: Level): Level {
  return profile?.skills[skill]?.level ?? profile?.level ?? fallback;
}
