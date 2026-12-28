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
import { BigButton } from "@/components/ui/BigButton";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { isSupabaseConfigured } from "@/lib/supabase/config";

function safeNext(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/orang-tua";
  return value;
}

export function LoginClient() {
  const router = useRouter();
  const params = useSearchParams();
  const configured = isSupabaseConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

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
    setBusy(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    router.push(safeNext(params.get("next")));
  }

  return (
    <main className="mx-auto min-h-full w-full max-w-md p-6 pb-16">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/" className="text-lg font-bold">
          ← Kembali
        </Link>
        <h1 className="text-2xl font-black">Masuk</h1>
        <span className="w-16" />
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

        {error ? <p className="text-sm font-bold text-coral">{error}</p> : null}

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
    </main>
  );
}
