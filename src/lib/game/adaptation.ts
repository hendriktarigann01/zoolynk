/**
 * Purpose: Pure progression rules (PRD §6) — level up/down and idle hint timing.
 * Caller: store, MissionPanel, tests.
 * Dependencies: ./types
 * Main Exports: startLevelForAge, emptySkillState, applyOutcome, isIdleHintDue, constants.
 * Side Effects: none.
 */

import type { Level, SkillState } from "./types";

export const IDLE_HINT_MS = 15_000;
export const SUCCESS_STREAK_TO_LEVEL_UP = 3;
export const FAIL_STREAK_TO_LEVEL_DOWN = 2;

export function startLevelForAge(age: number): Level {
  if (age <= 4) return 1;
  if (age <= 6) return 2;
  return 3;
}

export function emptySkillState(level: Level): SkillState {
  return { level, streakSuccess: 0, streakFail: 0, practiced: 0 };
}

export function applyOutcome(
  current: SkillState,
  outcome: { passed: boolean; hintsUsed: number },
): SkillState {
  const practiced = (current.practiced ?? 0) + 1;
  if (!outcome.passed) {
    const streakFail = current.streakFail + 1;
    const drops = streakFail >= FAIL_STREAK_TO_LEVEL_DOWN && current.level > 1;
    return {
      level: drops ? ((current.level - 1) as Level) : current.level,
      streakFail: drops ? 0 : streakFail,
      streakSuccess: 0,
      practiced,
    };
  }

  const clean = outcome.hintsUsed === 0;
  const streakSuccess = clean ? current.streakSuccess + 1 : 0;
  const rises = streakSuccess >= SUCCESS_STREAK_TO_LEVEL_UP && current.level < 3;
  return {
    level: rises ? ((current.level + 1) as Level) : current.level,
    streakSuccess: rises ? 0 : streakSuccess,
    streakFail: 0,
    practiced,
  };
}

export function isIdleHintDue(elapsedMs: number): boolean {
  return elapsedMs >= IDLE_HINT_MS;
}
