/**
 * Purpose: Parent profile management and password-reauthenticated deletion (PRD §7, §12).
 * Caller: ParentClient
 * Dependencies: next/server, ../../lib/api/schemas, ../../lib/game/adaptation, ../../lib/supabase/*
 * Main Exports: POST, DELETE
 * Side Effects: mutates child_profiles / skill_levels or deletes parent account.
 */

import { NextResponse } from "next/server";
import { parentProfileActionSchema, parentReauthDeleteSchema } from "@/lib/api/schemas";
import { startLevelForAge } from "@/lib/game/adaptation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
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
  const parsed = parentProfileActionSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const payload = parsed.data;
  if (payload.action === "create") {
    const { data, error } = await supabase
      .from("child_profiles")
      .insert({
        parent_id: user.id,
        nickname: payload.nickname,
        avatar: payload.avatar,
        age: payload.age,
        level: startLevelForAge(payload.age),
      })
      .select("id")
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Failed to create profile" }, { status: 500 });
    }
    return NextResponse.json({ ok: true, profileId: data.id });
  }

  if (payload.action === "set_reminder") {
    const { error } = await supabase
      .from("child_profiles")
      .update({ reminder_minutes: payload.reminderMinutes })
      .eq("id", payload.profileId)
      .eq("parent_id", user.id);

    if (error) {
      return NextResponse.json({ error: "Failed to update reminder" }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  }

  const { data: profile } = await supabase
    .from("child_profiles")
    .select("age")
    .eq("id", payload.profileId)
    .eq("parent_id", user.id)
    .maybeSingle();

  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const resetLevel = startLevelForAge(profile.age);
  const { error } = await supabase.from("skill_levels").upsert(
    {
      parent_id: user.id,
      profile_id: payload.profileId,
      skill: payload.skill,
      level: resetLevel,
      streak_success: 0,
      streak_fail: 0,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "profile_id,skill" },
  );

  if (error) {
    return NextResponse.json({ error: "Failed to reset skill" }, { status: 500 });
  }
  return NextResponse.json({ ok: true, level: resetLevel });
}

export async function DELETE(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !user.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const raw = await request.json().catch(() => null);
  const parsed = parentReauthDeleteSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const { error: reauthError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: parsed.data.password,
  });
  if (reauthError) {
    return NextResponse.json({ error: "Reauthentication failed" }, { status: 403 });
  }

  if (parsed.data.target === "profile" && parsed.data.profileId) {
    const { error } = await supabase
      .from("child_profiles")
      .delete()
      .eq("id", parsed.data.profileId)
      .eq("parent_id", user.id);

    if (error) {
      return NextResponse.json({ error: "Failed to delete profile" }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Service key missing" }, { status: 503 });
  }
  const { error: deleteUserErr } = await admin.auth.admin.deleteUser(user.id);
  if (deleteUserErr) {
    return NextResponse.json({ error: "Failed to delete account" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
