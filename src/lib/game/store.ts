/**
 * Purpose: Progress store for Opsi B — browser localStorage, no backend yet.
 * Caller: play page, components.
 * Dependencies: ./types, ./adaptation
 * Main Exports: useGameStore, STORAGE_KEY, loadState, defaultState.
 * Side Effects: reads/writes localStorage.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { applyOutcome, startLevelForAge, emptySkillState } from "./adaptation";
import type { GameState, Level, MissionOutcome, Skill } from "./types";

export const STORAGE_KEY = "zoolynk.state.v1";

const SKILLS: Skill[] = ["search", "hearing", "matching", "recognizing", "observing"];

export function defaultState(age = 5): GameState {
  const level = startLevelForAge(age);
  return {
    age,
    level,
    selectedRegionId: null,
    collection: {},
    skills: Object.fromEntries(
      SKILLS.map((skill) => [skill, emptySkillState(level)]),
    ) as GameState["skills"],
    favorites: { animals: {}, regions: {} },
    session: { startedAt: Date.now(), lastBreakAt: Date.now(), reminderMinutes: 20 },
  };
}

interface GameStore extends GameState {
  setAge: (age: number) => void;
  selectRegion: (regionId: string) => void;
  recordOutcome: (outcome: MissionOutcome) => void;
  setReminderMinutes: (minutes: number) => void;
  reset: () => void;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      ...defaultState(),

      setAge: (age) =>
        set(() => {
          const level = startLevelForAge(age);
          return {
            age,
            level,
            skills: Object.fromEntries(
              SKILLS.map((skill) => [skill, emptySkillState(level)]),
            ) as GameState["skills"],
          };
        }),

      selectRegion: (regionId) => set({ selectedRegionId: regionId }),

      recordOutcome: (outcome) =>
        set((state) => {
          const current = state.skills[outcome.skill] ?? emptySkillState(state.level);
          const next = applyOutcome(current, outcome);
          return {
            skills: { ...state.skills, [outcome.skill]: next },
            collection: outcome.passed
              ? {
                  ...state.collection,
                  [outcome.animalId]: {
                    animalId: outcome.animalId,
                    regionId: state.selectedRegionId ?? "terumbu-karang",
                    completedAt: new Date().toISOString(),
                    attempts: (state.collection[outcome.animalId]?.attempts ?? 0) + 1,
                  },
                }
              : state.collection,
            favorites: {
              animals: {
                ...state.favorites.animals,
                [outcome.animalId]: (state.favorites.animals[outcome.animalId] ?? 0) + 1,
              },
              regions: state.favorites.regions,
            },
          };
        }),

      setReminderMinutes: (minutes) =>
        set((state) => ({ session: { ...state.session, reminderMinutes: minutes } })),

      reset: () => set(defaultState()),
    }),
    { name: STORAGE_KEY, version: 1 },
  ),
);

export function loadState(age = 5): GameState {
  return defaultState(age);
}

export function levelOf(state: GameState, skill: Skill): Level {
  return state.skills[skill]?.level ?? state.level;
}
