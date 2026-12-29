<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Development & Coding Principles (Antigravity & Agents Guidelines)

These rules MUST be respected and applied in every task, refactoring, and conversation:

1. **DRY & Clean Code:**
   - Ekstrak logika berulang ke helper atau custom hook terpisah.
   - Gunakan penamaan variabel dan fungsi yang jelas dan self-documenting.
   - Eliminasi duplikasi kode (*duplicate code*).
   - Gunakan *early-return pattern* untuk meminimalkan *nested if-else*.

2. **Komentar Secukupnya (No Obvious Comments):**
   - JANGAN menulis komentar untuk hal-hal yang sudah jelas terbaca dari kode (contoh buruk: `// fetch user data`, `// return result`, `// handle click`).
   - Tulis komentar HANYA untuk menjelaskan alasan teknis non-obvious ("WHY", bukan "WHAT"), algoritma kompleks, atau workaround khusus.

3. **KISS & YAGNI:**
   - Buat solusi yang paling sederhana, bersih, dan efektif.
   - Hindari *over-engineering* atau membuat abstraksi berlebih untuk kebutuhan yang belum ada.

4. **Robustness & Integrity:**
   - Tangani error dan *edge cases* secara defensif.
   - Jaga integritas fitur, arsitektur, dan kode yang sudah berjalan dengan baik.

5. **Dead Code Cleanup:**
   - Hapus kode, import, variabel, fungsi, komponen, logic, serta styling yang sudah tidak digunakan atau tidak memiliki kontribusi terhadap aplikasi.

6. **Konsistensi Tipografi (Typography Standard):**
   - Gunakan maksimal **3 font weight**: `font-medium` (body/deskripsi), `font-bold` (tombol/label/badge/navigasi), `font-extrabold` (judul halaman/section/kartu). Hindari `font-semibold` atau `font-black`.
   - Gunakan skala ukuran tetap (`text-xs`, `text-sm`, `text-base`, `text-lg`, `text-2xl` atau `.type-caption`, `.type-body`, `.type-subhead`, `.type-title`, `.type-heading`). Hindari ukuran arbitrary seperti `text-[10px]` / `text-[11px]`.
