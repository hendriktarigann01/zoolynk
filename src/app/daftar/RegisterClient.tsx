/**
 * Purpose: Parent registration with UU PDP consent checkbox, email verification handling, and guest migration (PRD §4, §12).
 * Caller: src/app/daftar/page.tsx
 * Dependencies: BigButton, createSupabaseBrowserClient, getAuthCallbackUrl, isSupabaseConfigured, useGameStore, migrateGuestToAccount
 * Main Exports: RegisterClient
 * Side Effects: registers user in Supabase Auth and records parent_consents once authenticated.
 */

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AccountModeInfo } from "@/components/ui/AccountModeInfo";
import { BigButton } from "@/components/ui/BigButton";
import { ZoolynkLogo } from "@/components/ui/ZoolynkLogo";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { getAuthCallbackUrl, isSupabaseConfigured } from "@/lib/supabase/config";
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
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [resendMessage, setResendMessage] = useState("");

  const canSubmit = consent && email.trim().includes("@") && password.length >= 6 && !busy;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!canSubmit) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Mode lokal aktif — sambungkan Supabase di .env.local untuk mengaktifkan akun.");
      return;
    }

    const cleanEmail = email.trim();
    const consentedAt = new Date().toISOString();

    setBusy(true);
    setError("");
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        emailRedirectTo: getAuthCallbackUrl("/orang-tua"),
        data: {
          consent_version: "v1-uupdp-draft",
          consented_at: consentedAt,
        },
      },
    });
    if (signUpError || !data.user) {
      setError(signUpError?.message ?? "Gagal mendaftar.");
      setBusy(false);
      return;
    }

    if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      setError("Email ini sudah terdaftar. Silakan masuk lewat halaman Masuk.");
      setBusy(false);
      return;
    }

    if (!data.session) {
      setPendingEmail(cleanEmail);
      setBusy(false);
      return;
    }

    await supabase.from("parent_consents").upsert({
      parent_id: data.user.id,
      consent_version: "v1-uupdp-draft",
      consented_at: consentedAt,
    });

    if (guest) {
      await migrateGuestToAccount(guest);
    }

    setBusy(false);
    router.push("/orang-tua");
  }

  async function handleResend() {
    if (!pendingEmail || busy) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setBusy(true);
    setResendMessage("");
    setError("");
    const { error: resendErr } = await supabase.auth.resend({
      type: "signup",
      email: pendingEmail,
      options: {
        emailRedirectTo: getAuthCallbackUrl("/orang-tua"),
      },
    });
    setBusy(false);

    if (resendErr) {
      setError(resendErr.message);
      return;
    }
    setResendMessage("Email konfirmasi baru sudah dikirim. Cek kotak masuk atau folder Spam.");
  }

  return (
    <main className="mx-auto min-h-full w-full max-w-md p-6 pb-16">
      <div className="mb-4 flex items-center justify-between">
        <Link href="/" className="type-subhead">
          ← Kembali
        </Link>
        <h1 className="type-heading">Daftar</h1>
        <span className="w-16" />
      </div>

      <div className="mb-5 flex justify-center">
        <ZoolynkLogo className="h-20 w-auto" />
      </div>

      {!configured ? (
        <p className="mb-4 rounded-3xl border-2 border-ink bg-white p-4 text-sm text-deep/80">
          Mode lokal aktif — sambungkan Supabase di .env.local untuk mengaktifkan akun.
        </p>
      ) : null}

      {pendingEmail ? (
        <section className="flex flex-col gap-4 rounded-3xl border-2 border-ink bg-white p-5 shadow-[0_6px_0_0_var(--color-ink)]">
          <h2 className="text-xl font-extrabold text-ink">Cek email konfirmasi</h2>
          <p className="text-sm leading-relaxed text-deep/85">
            Kami sudah mengirim tautan verifikasi ke{" "}
            <span className="font-bold text-ink">{pendingEmail}</span>. Klik tautan tersebut untuk
            mengaktifkan akun orang tua dan menyinkronkan progres anak.
          </p>
          <p className="rounded-2xl border border-ink/20 bg-foam p-3 text-xs leading-relaxed text-deep/75">
            Belum terlihat? Cek folder Spam atau tab Promosi.
          </p>
          {error ? <p className="text-sm font-bold text-coral">{error}</p> : null}
          {resendMessage ? <p className="text-sm font-bold text-leaf">{resendMessage}</p> : null}
          <BigButton type="button" tone="plain" className="w-full" disabled={busy} onClick={handleResend}>
            Kirim ulang email
          </BigButton>
          <Link href="/masuk" className="text-center text-base font-bold text-sea">
            Sudah konfirmasi? Masuk
          </Link>
        </section>
      ) : (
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
      )}

      <AccountModeInfo />
    </main>
  );
}
