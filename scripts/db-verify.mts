/**
 * Purpose: Verify all 4 Supabase tables exist and anon access is blocked by RLS.
 * Caller: npm run db:verify
 * Dependencies: node:fs, node:path
 * Main Exports: none.
 * Side Effects: sends read-only REST checks to Supabase.
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

function loadEnv(): Record<string, string> {
  const map: Record<string, string> = {};
  for (const filename of [".env", ".env.local"]) {
    const envPath = resolve(filename);
    if (!existsSync(envPath)) continue;
    for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq > 0) {
        map[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
      }
    }
  }
  return map;
}

const TABLES = ["parent_consents", "child_profiles", "progress", "skill_levels"];

async function main() {
  const env = { ...loadEnv(), ...process.env };
  const url = env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !anonKey || !serviceKey) {
    console.error("NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, dan SUPABASE_SERVICE_ROLE_KEY wajib diisi.");
    process.exit(1);
  }

  let failed = false;
  for (const table of TABLES) {
    const svcRes = await fetch(`${url}/rest/v1/${table}?select=*&limit=1`, {
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
    });
    const anonRes = await fetch(`${url}/rest/v1/${table}?select=*&limit=1`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
    });
    const anonBody = (await anonRes.json().catch(() => null)) as unknown[] | null;
    const anonEmpty = Array.isArray(anonBody) && anonBody.length === 0;
    console.log(`${table}: service=${svcRes.status}, anon=${anonRes.status} (rows=${Array.isArray(anonBody) ? anonBody.length : "err"})`);
    if (svcRes.status !== 200 || !anonEmpty) {
      failed = true;
    }
  }

  if (failed) {
    console.error("Verifikasi database gagal. Pastikan supabase/migrations/full_setup.sql sudah dijalankan.");
    process.exit(1);
  }
  console.log("Semua 4 tabel terverifikasi dan RLS aktif.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
