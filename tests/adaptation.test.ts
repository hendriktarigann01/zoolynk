/**
 * Purpose: Unit tests for progression rules (PRD §6).
 * Caller: vitest run
 * Dependencies: ../src/lib/game/adaptation, vitest
 * Main Exports: none.
 * Side Effects: none.
 */

import { describe, expect, it } from "vitest";
import {
  emptySkillState,
  applyOutcome,
  isIdleHintDue,
  startLevelForAge,
  IDLE_HINT_MS,
} from "../src/lib/game/adaptation";

describe("startLevelForAge", () => {
  it("maps age to starting level", () => {
    expect(startLevelForAge(4)).toBe(1);
    expect(startLevelForAge(5)).toBe(2);
    expect(startLevelForAge(7)).toBe(3);
  });
});

describe("applyOutcome", () => {
  it("levels up after three clean successes", () => {
    let state = emptySkillState(1);
    state = applyOutcome(state, { passed: true, hintsUsed: 0 });
    state = applyOutcome(state, { passed: true, hintsUsed: 0 });
    expect(state.level).toBe(1);
    state = applyOutcome(state, { passed: true, hintsUsed: 0 });
    expect(state.level).toBe(2);
    expect(state.streakSuccess).toBe(0);
  });

  it("does not level up when hints were used", () => {
    let state = emptySkillState(1);
    state = applyOutcome(state, { passed: true, hintsUsed: 0 });
    state = applyOutcome(state, { passed: true, hintsUsed: 1 });
    expect(state.streakSuccess).toBe(0);
    state = applyOutcome(state, { passed: true, hintsUsed: 0 });
    expect(state.level).toBe(1);
  });

  it("levels down after two failures", () => {
    let state = emptySkillState(3);
    state = applyOutcome(state, { passed: false, hintsUsed: 0 });
    expect(state.level).toBe(3);
    state = applyOutcome(state, { passed: false, hintsUsed: 0 });
    expect(state.level).toBe(2);
  });

  it("clamps level at 1 and 3", () => {
    let low = emptySkillState(1);
    low = applyOutcome(low, { passed: false, hintsUsed: 0 });
    low = applyOutcome(low, { passed: false, hintsUsed: 0 });
    expect(low.level).toBe(1);

    let high = emptySkillState(3);
    for (let i = 0; i < 6; i += 1) high = applyOutcome(high, { passed: true, hintsUsed: 0 });
    expect(high.level).toBe(3);
  });
});

describe("isIdleHintDue", () => {
  it("triggers at 15 seconds", () => {
    expect(isIdleHintDue(IDLE_HINT_MS - 1)).toBe(false);
    expect(isIdleHintDue(IDLE_HINT_MS)).toBe(true);
  });
});
