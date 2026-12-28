/**
 * Purpose: Server Supabase client bound to Next.js request cookies.
 * Caller: Server Components, Route Handlers.
 * Dependencies: @supabase/ssr, next/headers, ./config
 * Main Exports: createSupabaseServerClient
 * Side Effects: reads/writes HTTP cookies.
 */

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabasePublicEnv } from "./config";

export async function createSupabaseServerClient() {
  const env = getSupabasePublicEnv();
  if (!env) return null;
  const cookieStore = await cookies();
  return createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          return;
        }
      },
    },
  });
}
