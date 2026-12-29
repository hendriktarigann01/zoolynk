/**
 * Purpose: Next.js 16.5 request proxy — refresh Supabase session and guard API routes.
 * Caller: Next.js App Router runtime.
 * Dependencies: @supabase/ssr, next/server, ./lib/supabase/config
 * Main Exports: proxy, config
 * Side Effects: refreshes auth cookies and returns 401 for unauthenticated /api/* requests when configured.
 */

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicEnv } from "@/lib/supabase/config";

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/") {
    if (request.nextUrl.searchParams.has("code") || request.nextUrl.searchParams.has("error")) {
      const callbackUrl = request.nextUrl.clone();
      callbackUrl.pathname = "/auth/callback";
      return NextResponse.redirect(callbackUrl);
    }
    return NextResponse.next();
  }

  const env = getSupabasePublicEnv();
  if (!env) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return response;
}

export const config = {
  matcher: ["/", "/orang-tua/:path*", "/api/progress", "/api/guest/:path*", "/api/parent/:path*"],
};
