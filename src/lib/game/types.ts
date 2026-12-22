/**
 * Purpose: Shared types for game state, content, and progression.
 * Caller: library modules, store, components.
 * Dependencies: none.
 * Main Exports: type definitions.
 * Side Effects: none.
 */

export type RegionStatus = "draft" | "published";
export type AssetKind = "model" | "animation" | "audio" | "voice";
export type Skill = "search" | "hearing" | "matching" | "recognizing" | "observing";
export type MissionType =
  | "kamuflase"
  | "tebak-suara"
  | "cocokkan-jejak"
  | "beri-makan"
  | "antar-ke-induk"
  | "mode-foto";

export type Level = 1 | 2 | 3;

export interface Region {
  id: string;
  name: string;
  order: number;
  status: RegionStatus;
  biome: string;
  palette: string;
}

export interface Animal {
  id: string;
  regionId: string;
  name: string;
  group: string;
  status: "draft" | "published";
  tagline: string;
  color: string;
  assets: AssetKind[];
  facts: Fact[];
  missions: Mission[];
  placeholder: boolean;
}

export interface Fact {
  id: string;
  animalId: string;
  text: string;
  sourceUrl: string;
  checkedAt: string;
  status: "verified" | "unverified";
}

export interface Mission {
  id: string;
  animalId: string;
  type: MissionType;
  skill: Skill;
  level: Level;
  prompt: string;
  options: string[];
  answer: string;
  hint: string;
  requires: AssetKind[];
}

export interface CollectionEntry {
  animalId: string;
  regionId: string;
  completedAt: string;
  attempts: number;
}

export interface SkillState {
  level: Level;
  streakSuccess: number;
  streakFail: number;
}

export type SkillMap = Record<Skill, SkillState>;

export interface Session {
  startedAt: number;
  lastBreakAt: number;
  reminderMinutes: number;
  playMs: number;
}

export interface ProfileState {
  id: string;
  nickname: string;
  avatar: string;
  age: number;
  level: Level;
  collection: Record<string, CollectionEntry>;
  skills: SkillMap;
  favorites: { animals: Record<string, number>; regions: Record<string, number> };
  session: Session;
}

export interface RootState {
  profiles: ProfileState[];
  activeProfileId: string;
  parentPin: string | null;
}

export interface MissionOutcome {
  animalId: string;
  regionId: string;
  missionId: string;
  skill: Skill;
  type: MissionType;
  passed: boolean;
  hintsUsed: number;
  elapsedMs: number;
}

export interface GameState {
  age: number;
  level: Level;
  selectedRegionId: string | null;
  collection: Record<string, CollectionEntry>;
  skills: SkillMap;
  favorites: { animals: Record<string, number>; regions: Record<string, number> };
  session: { startedAt: number; lastBreakAt: number; reminderMinutes: number };
}

export interface NewProfileInput {
  nickname: string;
  avatar: string;
  age: number;
}
