/**
 * Purpose: Run Supabase schema + RLS migrations via DATABASE_URL or Supabase CLI, or print exact guided steps.
 * Caller: npm run db:migrate
 * Dependencies: node:child_process, node:fs, node:path
 * Main Exports: none.
 * Side Effects: applies SQL migrations when DB credentials exist.
 */

import { execFileSync } from "node:child_process";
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

function extractProjectRef(supabaseUrl: string): string | null {
  const match = supabaseUrl.match(/^https:\/\/([a-z0-9-]+)\.supabase\.co/i);
  return match?.[1] ?? null;
}

const env = { ...loadEnv(), ...process.env };
const dbUrl = env.DATABASE_URL?.trim();
const accessToken = env.SUPABASE_ACCESS_TOKEN?.trim();
const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
const projectRef = extractProjectRef(supabaseUrl);

if (dbUrl) {
  console.log("Menjalankan supabase/migrations/full_setup.sql lewat psql...");
  execFileSync("psql", [dbUrl, "-v", "ON_ERROR_STOP=1", "-f", "supabase/migrations/full_setup.sql"], {
    stdio: "inherit",
  });
  console.log("Menjalankan supabase/tests/rls_test.sql...");
  execFileSync("psql", [dbUrl, "-v", "ON_ERROR_STOP=1", "-f", "supabase/tests/rls_test.sql"], {
    stdio: "inherit",
  });
  console.log("Migrasi dan uji RLS selesai.");
  process.exit(0);
}

if (accessToken && projectRef) {
  console.log(`Menautkan proyek Supabase (${projectRef}) dan menjalankan db push...`);
  execFileSync("npx", ["supabase", "link", "--project-ref", projectRef], {
    stdio: "inherit",
    shell: true,
  });
  execFileSync("npx", ["supabase", "db", "push"], { stdio: "inherit", shell: true });
  console.log("Migrasi Supabase CLI selesai.");
  process.exit(0);
}

console.log(
  [
    "REST API Supabase (SUPABASE_SERVICE_ROLE_KEY) tidak mengizinkan DDL CREATE TABLE langsung.",
    "Pilih salah satu cara tercepat berikut:",
    `1. Buka SQL Editor: https://supabase.com/dashboard/project/${projectRef ?? "<project-ref>"}/sql/new`,
    "   Salin isi file supabase/migrations/full_setup.sql lalu klik Run.",
    "2. Atau tambahkan DATABASE_URL=postgresql://... (dari tombol Connect di Supabase) ke .env, lalu jalankan: npm run db:migrate",
    "Setelah selesai, verifikasi tabel & RLS dengan: npm run db:verify",
  ].join("\n"),
);
