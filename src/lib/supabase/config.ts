/**
 * Purpose: Read and validate public Supabase environment variables.
 * Caller: browser/server Supabase clients, proxy, UI components.
 * Dependencies: none.
 * Main Exports: isSupabaseConfigured, getSupabasePublicEnv
 * Side Effects: none.
 */

export function getSupabasePublicEnv(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabasePublicEnv() !== null;
}

export function getAuthCallbackUrl(nextPath = "/orang-tua"): string {
  const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  const origin =
    configuredOrigin || (typeof window !== "undefined" ? window.location.origin : "");
  const suffix =
    nextPath && nextPath !== "/orang-tua" ? `?next=${encodeURIComponent(nextPath)}` : "";
  return origin ? `${origin}/auth/callback${suffix}` : `/auth/callback${suffix}`;
}
