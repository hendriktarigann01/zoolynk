/**
 * Purpose: Unit tests for API request validation schemas (PRD §7, §11, §12).
 * Caller: vitest run
 * Dependencies: ../src/lib/api/schemas, vitest
 * Main Exports: none.
 * Side Effects: none.
 */

import { describe, expect, it } from "vitest";
import {
  guestMigrateSchema,
  parentProfileActionSchema,
  parentReauthDeleteSchema,
  progressPayloadSchema,
} from "../src/lib/api/schemas";

describe("API schemas", () => {
  it("validates progress payload and rejects invalid level or negative delta", () => {
    const valid = progressPayloadSchema.safeParse({
      profileId: "11111111-1111-4111-8111-111111111111",
      regionId: "terumbu-karang",
      animalId: "ikan-badut",
      skill: "recognizing",
      passed: true,
      level: 2,
      streakSuccess: 1,
      streakFail: 0,
      playMsDelta: 5000,
    });
    expect(valid.success).toBe(true);

    const invalid = progressPayloadSchema.safeParse({
      profileId: "not-a-uuid",
      regionId: "terumbu-karang",
      animalId: "ikan-badut",
      skill: "recognizing",
      passed: true,
      level: 4,
      streakSuccess: 0,
      streakFail: 0,
      playMsDelta: -1,
    });
    expect(invalid.success).toBe(false);
  });

  it("enforces 10-60 reminderMinutes and 3-12 age in guest migration and parent actions", () => {
    const badGuest = guestMigrateSchema.safeParse({
      guestId: "p-1",
      nickname: "Penjelajah",
      avatar: "bintang",
      age: 2,
      reminderMinutes: 5,
      playMs: 0,
      collection: [],
      skills: [],
    });
    expect(badGuest.success).toBe(false);

    const badReminder = parentProfileActionSchema.safeParse({
      action: "set_reminder",
      profileId: "11111111-1111-4111-8111-111111111111",
      reminderMinutes: 90,
    });
    expect(badReminder.success).toBe(false);
  });

  it("requires password and profileId when deleting a child profile", () => {
    const missingProfileId = parentReauthDeleteSchema.safeParse({
      password: "secret-password",
      target: "profile",
    });
    expect(missingProfileId.success).toBe(false);

    const validAccountDelete = parentReauthDeleteSchema.safeParse({
      password: "secret-password",
      target: "account",
    });
    expect(validAccountDelete.success).toBe(true);
  });
});
