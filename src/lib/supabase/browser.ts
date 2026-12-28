/**
 * Purpose: Browser Supabase client for auth and RLS-scoped client queries.
 * Caller: LoginClient, RegisterClient, ParentClient.
 * Dependencies: @supabase/ssr, ./config
 * Main Exports: createSupabaseBrowserClient
 * Side Effects: reads/writes auth cookies in browser.
 */

"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicEnv } from "./config";

export function createSupabaseBrowserClient() {
  const env = getSupabasePublicEnv();
  if (!env) return null;
  return createBrowserClient(env.url, env.anonKey);
}
