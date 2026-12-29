/**
 * Purpose: Unit tests for Supabase auth callback URL resolution.
 * Caller: vitest run
 * Dependencies: ../src/lib/supabase/config, vitest
 * Main Exports: none.
 * Side Effects: mutates process.env.NEXT_PUBLIC_SITE_URL within test scope.
 */

import { afterEach, describe, expect, it } from "vitest";
import { getAuthCallbackUrl } from "../src/lib/supabase/config";

describe("getAuthCallbackUrl", () => {
  const prevSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  afterEach(() => {
    if (prevSiteUrl === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = prevSiteUrl;
    }
  });

  it("uses NEXT_PUBLIC_SITE_URL without trailing slash and omits default next param", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://zoolynk.id/";
    expect(getAuthCallbackUrl("/orang-tua")).toBe("https://zoolynk.id/auth/callback");
    expect(getAuthCallbackUrl("/koleksi")).toBe("https://zoolynk.id/auth/callback?next=%2Fkoleksi");
  });

  it("falls back to relative path when NEXT_PUBLIC_SITE_URL and window are absent", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    expect(getAuthCallbackUrl("/orang-tua")).toBe("/auth/callback");
  });
});
