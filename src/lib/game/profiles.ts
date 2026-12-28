/**
 * Purpose: Factory for child profiles — nickname, avatar, age only (PRD §4).
 * Caller: store, parent page.
 * Dependencies: ./adaptation, ./types
 * Main Exports: createProfile, AVATARS, emptySkills.
 * Side Effects: none.
 */

import { emptySkillState, startLevelForAge } from "./adaptation";
import type { Level, ProfileState, Skill, SkillMap } from "./types";

export const AVATARS = ["bintang", "bulan", "ombak", "daun", "awan", "karang"] as const;

const SKILLS: Skill[] = ["search", "hearing", "matching", "recognizing", "observing"];

export function emptySkills(level: Level): SkillMap {
  return Object.fromEntries(SKILLS.map((skill) => [skill, emptySkillState(level)])) as SkillMap;
}

export function createProfile(input: { nickname: string; avatar: string; age: number }): ProfileState {
  const level = startLevelForAge(input.age);
  return {
    id: `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    nickname: input.nickname.trim().slice(0, 12) || "Anak",
    avatar: input.avatar,
    age: input.age,
    level,
    collection: {},
    skills: emptySkills(level),
    favorites: { animals: {}, regions: {}, missionTypes: {} },
    session: { startedAt: Date.now(), lastBreakAt: Date.now(), reminderMinutes: 20, playMs: 0 },
  };
}
