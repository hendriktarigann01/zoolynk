/**
 * Purpose: Concise comparison of Guest Mode vs Parent Account on auth pages.
 * Caller: LoginClient, RegisterClient
 * Dependencies: react
 * Main Exports: AccountModeInfo
 * Side Effects: none.
 */

export function AccountModeInfo() {
  return (
    <section className="mt-5 rounded-3xl border-2 border-ink/25 bg-white/90 p-4 text-xs leading-relaxed text-deep/85">
      <p className="mb-1.5 font-extrabold text-ink">Mode Tamu vs Akun Orang Tua</p>
      <ul className="space-y-1 font-medium">
        <li>
          <span className="font-bold text-ink">Mode Tamu:</span> Langsung bermain tanpa daftar,
          progres tersimpan di perangkat ini saja.
        </li>
        <li>
          <span className="font-bold text-ink">Akun Orang Tua:</span> Gratis, progres &amp; koleksi
          anak tersinkronisasi lintas perangkat dengan kontrol orang tua.
        </li>
      </ul>
    </section>
  );
}
