/**
 * Purpose: Server-only Supabase admin client using service role key (PRD §12).
 * Caller: DELETE /api/parent/profile only.
 * Dependencies: @supabase/supabase-js, ./config
 * Main Exports: createSupabaseAdminClient
 * Side Effects: bypasses RLS; must never be imported by client modules.
 */

import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicEnv } from "./config";

export function createSupabaseAdminClient() {
  const env = getSupabasePublicEnv();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!env || !serviceKey) return null;
  return createClient(env.url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
