/**
 * Purpose: Zod validation schemas for progress, guest migration, and parent API routes.
 * Caller: /api/progress, /api/guest/migrate, /api/parent/profile, tests.
 * Dependencies: zod
 * Main Exports: progressPayloadSchema, guestMigrateSchema, parentProfileActionSchema, parentReauthDeleteSchema.
 * Side Effects: none.
 */

import { z } from "zod";

const skillEnum = z.enum(["search", "hearing", "matching", "recognizing", "observing"]);
const levelSchema = z.union([z.literal(1), z.literal(2), z.literal(3)]);

export const progressPayloadSchema = z.object({
  profileId: z.string().uuid(),
  regionId: z.string().min(1).max(64),
  animalId: z.string().min(1).max(64),
  skill: skillEnum,
  passed: z.boolean(),
  level: levelSchema,
  streakSuccess: z.number().int().min(0).max(100),
  streakFail: z.number().int().min(0).max(100),
  playMsDelta: z.number().int().min(0).max(3_600_000).default(0),
});

export const guestMigrateSchema = z.object({
  guestId: z.string().min(1).max(128),
  nickname: z.string().trim().min(1).max(12),
  avatar: z.string().min(1).max(32),
  age: z.number().int().min(3).max(12),
  reminderMinutes: z.number().int().min(10).max(60),
  playMs: z.number().int().min(0).max(86_400_000),
  collection: z.array(
    z.object({
      regionId: z.string().min(1).max(64),
      animalId: z.string().min(1).max(64),
      completedAt: z.string().min(1),
      attempts: z.number().int().min(1).max(1000),
    }),
  ),
  skills: z.array(
    z.object({
      skill: skillEnum,
      level: levelSchema,
      streakSuccess: z.number().int().min(0).max(100),
      streakFail: z.number().int().min(0).max(100),
    }),
  ),
});

export const parentProfileActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("create"),
    nickname: z.string().trim().min(1).max(12),
    avatar: z.string().min(1).max(32),
    age: z.number().int().min(3).max(12),
  }),
  z.object({
    action: z.literal("set_reminder"),
    profileId: z.string().uuid(),
    reminderMinutes: z.number().int().min(10).max(60),
  }),
  z.object({
    action: z.literal("reset_skill"),
    profileId: z.string().uuid(),
    skill: skillEnum,
  }),
]);

export const parentReauthDeleteSchema = z
  .object({
    password: z.string().min(6).max(128),
    target: z.enum(["profile", "account"]),
    profileId: z.string().uuid().optional(),
  })
  .refine((data) => data.target !== "profile" || Boolean(data.profileId), {
    message: "profileId is required when deleting a profile",
  });
