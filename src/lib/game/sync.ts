/**
 * Purpose: Client sync helpers for mission progress and idempotent guest migration.
 * Caller: PlayClient, RegisterClient.
 * Dependencies: ../supabase/config, ./types
 * Main Exports: syncMissionProgress, migrateGuestToAccount
 * Side Effects: sends POST requests to /api/progress or /api/guest/migrate when configured.
 */

"use client";

import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { ProfileState, Skill } from "./types";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function syncMissionProgress(
  profile: ProfileState,
  payload: {
    regionId: string;
    animalId: string;
    skill: Skill;
    passed: boolean;
    playMsDelta?: number;
  },
): Promise<void> {
  if (!isSupabaseConfigured() || !UUID_RE.test(profile.id)) return;
  const skillState = profile.skills[payload.skill] ?? {
    level: profile.level,
    streakSuccess: 0,
    streakFail: 0,
  };
  await fetch("/api/progress", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      profileId: profile.id,
      regionId: payload.regionId,
      animalId: payload.animalId,
      skill: payload.skill,
      passed: payload.passed,
      level: skillState.level,
      streakSuccess: skillState.streakSuccess,
      streakFail: skillState.streakFail,
      playMsDelta: payload.playMsDelta ?? 0,
    }),
  }).catch(() => undefined);
}

export async function migrateGuestToAccount(profile: ProfileState): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  const response = await fetch("/api/guest/migrate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      guestId: profile.id,
      nickname: profile.nickname,
      avatar: profile.avatar,
      age: profile.age,
      reminderMinutes: profile.session.reminderMinutes,
      playMs: profile.session.playMs,
      collection: Object.values(profile.collection),
      skills: (Object.keys(profile.skills) as Skill[]).map((skill) => ({
        skill,
        ...profile.skills[skill],
      })),
    }),
  }).catch(() => null);

  if (!response || !response.ok) return null;
  const json = (await response.json().catch(() => null)) as { profileId?: string } | null;
  return json?.profileId ?? null;
}
