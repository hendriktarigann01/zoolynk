/**
 * Purpose: Idempotent guest-to-parent-account migration (PRD §4).
 * Caller: RegisterClient / sync helper after parent signup.
 * Dependencies: next/server, ../../lib/api/schemas, ../../lib/game/adaptation, ../../lib/supabase/server
 * Main Exports: POST
 * Side Effects: creates child_profile, progress, and skill_levels rows once per guestId.
 */

import { NextResponse } from "next/server";
import { guestMigrateSchema } from "@/lib/api/schemas";
import { startLevelForAge } from "@/lib/game/adaptation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const raw = await request.json().catch(() => null);
  const parsed = guestMigrateSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const body = parsed.data;
  const { data: existing } = await supabase
    .from("child_profiles")
    .select("id")
    .eq("parent_id", user.id)
    .eq("migrated_guest_id", body.guestId)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ migrated: false, profileId: existing.id });
  }

  const { data: created, error: createErr } = await supabase
    .from("child_profiles")
    .insert({
      parent_id: user.id,
      nickname: body.nickname,
      avatar: body.avatar,
      age: body.age,
      level: startLevelForAge(body.age),
      reminder_minutes: body.reminderMinutes,
      play_ms: body.playMs,
      migrated_guest_id: body.guestId,
    })
    .select("id")
    .single();

  if (createErr || !created) {
    return NextResponse.json({ error: "Failed to migrate profile" }, { status: 500 });
  }

  if (body.collection.length > 0) {
    await supabase.from("progress").upsert(
      body.collection.map((entry) => ({
        parent_id: user.id,
        profile_id: created.id,
        region_id: entry.regionId,
        animal_id: entry.animalId,
        completed_at: entry.completedAt,
        attempts: entry.attempts,
      })),
      { onConflict: "profile_id,animal_id" },
    );
  }

  if (body.skills.length > 0) {
    await supabase.from("skill_levels").upsert(
      body.skills.map((item) => ({
        parent_id: user.id,
        profile_id: created.id,
        skill: item.skill,
        level: item.level,
        streak_success: item.streakSuccess,
        streak_fail: item.streakFail,
        updated_at: new Date().toISOString(),
      })),
      { onConflict: "profile_id,skill" },
    );
  }

  return NextResponse.json({ migrated: true, profileId: created.id });
}
