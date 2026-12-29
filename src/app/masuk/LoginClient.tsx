/**
 * Purpose: Parent login form via Supabase Auth (PRD §4).
 * Caller: src/app/masuk/page.tsx
 * Dependencies: BigButton, createSupabaseBrowserClient, isSupabaseConfigured, next/navigation
 * Main Exports: LoginClient
 * Side Effects: authenticates parent session in browser cookies.
 */

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AccountModeInfo } from "@/components/ui/AccountModeInfo";
import { BigButton } from "@/components/ui/BigButton";
import { ZoolynkLogo } from "@/components/ui/ZoolynkLogo";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { currentProfile, useGameStore } from "@/lib/game/store";
import { migrateGuestToAccount } from "@/lib/game/sync";

function safeNext(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/orang-tua";
  return value;
}

export function LoginClient() {
  const router = useRouter();
  const params = useSearchParams();
  const guest = useGameStore(currentProfile);
  const configured = isSupabaseConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [resetMessage, setResetMessage] = useState("");
  const [error, setError] = useState(
    params.get("error") === "auth_callback"
      ? "Tautan konfirmasi tidak valid atau sudah kedaluwarsa. Silakan masuk atau daftar ulang."
      : "",
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Mode lokal aktif — sambungkan Supabase di .env.local untuk masuk.");
      return;
    }

    setBusy(true);
    setError("");
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError) {
      setBusy(false);
      setError(signInError.message);
      return;
    }

    if (guest) {
      await migrateGuestToAccount(guest);
    }
    setBusy(false);

    router.push(safeNext(params.get("next")));
  }

  async function handleResetPassword() {
    const cleanEmail = email.trim();
    if (!cleanEmail.includes("@")) {
      setError("Masukkan alamat email orang tua terlebih dahulu.");
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Mode lokal aktif — sambungkan Supabase di .env.local untuk reset kata sandi.");
      return;
    }
    setBusy(true);
    setError("");
    setResetMessage("");
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo: `${window.location.origin}/auth/callback?next=/orang-tua`,
    });
    setBusy(false);
    if (resetError) {
      setError(resetError.message);
      return;
    }
    setResetMessage("Tautan atur ulang kata sandi telah dikirim ke email Anda.");
  }

  return (
    <main className="mx-auto min-h-full w-full max-w-md p-6 pb-16">
      <div className="mb-4 flex items-center justify-between">
        <Link href="/" className="type-subhead">
          ← Kembali
        </Link>
        <h1 className="type-heading">Masuk</h1>
        <span className="w-16" />
      </div>

      <div className="mb-5 flex justify-center">
        <ZoolynkLogo className="h-20 w-auto" />
      </div>

      {!configured ? (
        <p className="mb-4 rounded-3xl border-2 border-ink bg-white p-4 text-sm text-deep/80">
          Mode lokal aktif — sambungkan Supabase di .env.local untuk masuk dengan akun.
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
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Kata sandi"
          className="w-full rounded-2xl border-2 border-ink px-4 py-3 text-lg"
        />

        <div className="flex justify-end">
          <button
            type="button"
            disabled={busy}
            onClick={handleResetPassword}
            className="text-xs font-bold text-sea underline"
          >
            Lupa kata sandi?
          </button>
        </div>

        {error ? <p className="text-sm font-bold text-coral">{error}</p> : null}
        {resetMessage ? <p className="text-sm font-bold text-leaf">{resetMessage}</p> : null}

        <BigButton
          type="submit"
          tone="sea"
          className="w-full"
          disabled={busy || !email.trim().includes("@") || password.length < 6}
        >
          Masuk
        </BigButton>

        <Link href="/daftar" className="text-center text-base font-bold text-deep/80">
          Belum punya akun? Daftar
        </Link>
      </form>

      <AccountModeInfo />
    </main>
  );
}
