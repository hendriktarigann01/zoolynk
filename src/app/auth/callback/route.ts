/**
 * Purpose: Exchange Supabase Auth PKCE code for an SSR session cookie and record UU PDP consent.
 * Caller: Email confirmation / magic-link redirect target (/auth/callback).
 * Dependencies: next/server, @/lib/supabase/server
 * Main Exports: GET
 * Side Effects: exchanges auth code for session cookies and upserts parent_consents.
 */

import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function safeNext(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/orang-tua";
  return value;
}

function buildRedirectUrl(request: Request, targetPath: string): URL {
  const url = new URL(request.url);
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") ?? "https";
  if (process.env.NODE_ENV !== "development" && forwardedHost) {
    return new URL(targetPath, `${forwardedProto}://${forwardedHost}`);
  }
  return new URL(targetPath, url.origin);
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const nextPath = safeNext(requestUrl.searchParams.get("next"));

  if (!code) {
    return NextResponse.redirect(buildRedirectUrl(request, "/masuk?error=auth_callback"));
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(buildRedirectUrl(request, "/masuk?error=auth_callback"));
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    return NextResponse.redirect(buildRedirectUrl(request, "/masuk?error=auth_callback"));
  }

  const meta = data.user.user_metadata ?? {};
  const consentVersion =
    typeof meta.consent_version === "string" ? meta.consent_version : "v1-uupdp-draft";
  const consentedAt =
    typeof meta.consented_at === "string" ? meta.consented_at : new Date().toISOString();

  await supabase.from("parent_consents").upsert({
    parent_id: data.user.id,
    consent_version: consentVersion,
    consented_at: consentedAt,
  });

  const separator = nextPath.includes("?") ? "&" : "?";
  return NextResponse.redirect(buildRedirectUrl(request, `${nextPath}${separator}verified=1`));
}
