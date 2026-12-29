/**
 * Purpose: Indonesian 404 page so missing routes never show Next.js default English 404.
 * Caller: Next.js App Router.
 * Dependencies: Link, ZoolynkLogo
 * Main Exports: default NotFound
 * Side Effects: none.
 */

import Link from "next/link";
import { ZoolynkLogo } from "@/components/ui/ZoolynkLogo";

export default function NotFound() {
  return (
    <main className="mx-auto flex h-full w-full max-w-md flex-col items-center justify-center gap-6 p-6 text-center">
      <ZoolynkLogo className="h-auto w-44" />
      <div className="w-full rounded-3xl border-2 border-ink bg-white p-6 shadow-[0_6px_0_0_var(--color-ink)]">
        <p className="mb-1 text-sm font-black uppercase tracking-wider text-coral">404</p>
        <h1 className="mb-2 text-2xl font-black text-ink">Halaman tidak ditemukan</h1>
        <p className="mb-5 text-sm leading-relaxed text-deep/80">
          Wah, jalur ini belum ada di peta satwa. Yuk kembali ke beranda untuk melanjutkan petualangan!
        </p>
        <Link
          href="/"
          className="inline-flex min-h-14 w-full items-center justify-center rounded-3xl border-2 border-ink bg-sea px-6 text-lg font-semibold text-white shadow-[0_4px_0_0_var(--color-ink)] active:translate-y-[3px] active:shadow-none"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </main>
  );
}
