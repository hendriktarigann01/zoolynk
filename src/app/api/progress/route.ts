/**
 * Purpose: Record mission outcome in one request per mission (PRD §11).
 * Caller: client sync helper after mission completion.
 * Dependencies: next/server, ../../lib/api/schemas, ../../lib/supabase/server
 * Main Exports: POST
 * Side Effects: upserts skill_levels, progress, and play_ms in Supabase.
 */

import { NextResponse } from "next/server";
import { progressPayloadSchema } from "@/lib/api/schemas";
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
  const parsed = progressPayloadSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const body = parsed.data;
  const { data: profile, error: profileErr } = await supabase
    .from("child_profiles")
    .select("id, play_ms")
    .eq("id", body.profileId)
    .eq("parent_id", user.id)
    .maybeSingle();

  if (profileErr || !profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const { error: skillErr } = await supabase.from("skill_levels").upsert(
    {
      parent_id: user.id,
      profile_id: body.profileId,
      skill: body.skill,
      level: body.level,
      streak_success: body.streakSuccess,
      streak_fail: body.streakFail,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "profile_id,skill" },
  );
  if (skillErr) {
    return NextResponse.json({ error: "Failed to save skill" }, { status: 500 });
  }

  if (body.passed) {
    const { data: existing } = await supabase
      .from("progress")
      .select("attempts")
      .eq("profile_id", body.profileId)
      .eq("animal_id", body.animalId)
      .maybeSingle();

    const { error: progErr } = await supabase.from("progress").upsert(
      {
        parent_id: user.id,
        profile_id: body.profileId,
        region_id: body.regionId,
        animal_id: body.animalId,
        completed_at: new Date().toISOString(),
        attempts: (existing?.attempts ?? 0) + 1,
      },
      { onConflict: "profile_id,animal_id" },
    );
    if (progErr) {
      return NextResponse.json({ error: "Failed to save progress" }, { status: 500 });
    }
  }

  if (body.playMsDelta > 0) {
    await supabase
      .from("child_profiles")
      .update({ play_ms: Number(profile.play_ms ?? 0) + body.playMsDelta })
      .eq("id", body.profileId)
      .eq("parent_id", user.id);
  }

  return NextResponse.json({ ok: true });
}
