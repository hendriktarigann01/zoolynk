/**
 * Purpose: Parent registration with UU PDP consent checkbox and guest migration (PRD §4, §12).
 * Caller: src/app/daftar/page.tsx
 * Dependencies: BigButton, createSupabaseBrowserClient, isSupabaseConfigured, useGameStore, migrateGuestToAccount
 * Main Exports: RegisterClient
 * Side Effects: registers user in Supabase Auth and records parent_consents.
 */

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BigButton } from "@/components/ui/BigButton";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { currentProfile, useGameStore } from "@/lib/game/store";
import { migrateGuestToAccount } from "@/lib/game/sync";

export function RegisterClient() {
  const router = useRouter();
  const guest = useGameStore(currentProfile);
  const configured = isSupabaseConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const canSubmit = consent && email.trim().includes("@") && password.length >= 6 && !busy;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!canSubmit) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Mode lokal aktif — sambungkan Supabase di .env.local untuk mengaktifkan akun.");
      return;
    }

    setBusy(true);
    setError("");
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });
    if (signUpError || !data.user) {
      setError(signUpError?.message ?? "Gagal mendaftar.");
      setBusy(false);
      return;
    }

    await supabase.from("parent_consents").upsert({
      parent_id: data.user.id,
      consent_version: "v1-uupdp-draft",
      consented_at: new Date().toISOString(),
    });

    if (guest) {
      await migrateGuestToAccount(guest);
    }

    setBusy(false);
    router.push("/orang-tua");
  }

  return (
    <main className="mx-auto min-h-full w-full max-w-md p-6 pb-16">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/" className="text-lg font-bold">
          ← Kembali
        </Link>
        <h1 className="text-2xl font-black">Daftar</h1>
        <span className="w-16" />
      </div>

      {!configured ? (
        <p className="mb-4 rounded-3xl border-2 border-ink bg-white p-4 text-sm text-deep/80">
          Mode lokal aktif — sambungkan Supabase di .env.local untuk mengaktifkan akun.
        </p>
      ) : null}

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 rounded-3xl border-2 border-ink bg-white p-5 shadow-[0_6px_0_0_var(--color-ink)]"
      >
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Email orang tua"
          className="w-full rounded-2xl border-2 border-ink px-4 py-3 text-lg"
        />
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Kata sandi (min. 6)"
          className="w-full rounded-2xl border-2 border-ink px-4 py-3 text-lg"
        />
        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-ink/30 bg-foam p-3 text-sm leading-snug">
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 accent-sea"
          />
          <span>
            Saya orang tua/wali dan menyetujui penyimpanan nama panggilan, avatar, umur, serta
            progres belajar anak sesuai UU PDP.
          </span>
        </label>

        {error ? <p className="text-sm font-bold text-coral">{error}</p> : null}

        <BigButton type="submit" tone="sea" className="w-full" disabled={!canSubmit}>
          Daftar
        </BigButton>

        <Link href="/masuk" className="text-center text-base font-bold text-deep/80">
          Sudah punya akun? Masuk
        </Link>
      </form>
    </main>
  );
}
