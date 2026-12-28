# Keputusan Arsitektur Zoolynk (ADR)

Dokumen ini mencatat keputusan arsitektur yang dikunci selama pengembangan berdasarkan `docs/product-requirements-document.md` (PRD v1.0).

---

## ADR-001 — Arsitektur Data Hybrid (Opsi 1)

- **Keputusan:** Konten wilayah, hewan, fakta, dan misi disimpan sebagai modul TypeScript terstruktur per wilayah di Git dan divalidasi di CI (`npm run validate:content`). Aset biner (GLB dan audio) disimpan di Storage/CDN. Supabase PostgreSQL (Fase D) hanya menyimpan persetujuan orang tua dan 3 tabel data dinamis anak (`child_profiles`, `progress`, `skill_levels`) dengan RLS `parent_id = auth.uid()`.
- **Alasan:** Proyek tidak menggunakan Admin CMS UI. Menaruh konten statis di database menambah latency pada jaringan seluler, memakan kuota Free Tier, dan menyulitkan mode tamu tanpa manfaat penyuntingan runtime.

## ADR-002 — Strategi Visual Bertahap (Siluet Prosedural -> Spike GLB)

- **Keputusan:** Fase B menggunakan 5 siluet 3D prosedural yang berbeda jelas (`fish`, `turtle`, `octopus`, `starfish`, `shark`) agar anak pra-baca dapat mengenali masing-masing hewan. Fase C menguji 1 irisan vertikal model GLB AI + rekaman audio asli (`ikan-badut`) pada perangkat Android kelas menengah-bawah sebelum produksi penuh 10 hewan.
- **Alasan:** Memastikan alur permainan dapat diuji secara bermakna tanpa terblokir oleh pipeline aset 3D, sambil tetap menjaga verifikasi target `>=30 fps` dan `<8 MB` pada Fase C.

## ADR-003 — Konvensi Next.js 16.5

- **Keputusan:** Menggunakan `src/proxy.ts` (`export function proxy`) sebagai pengganti `middleware.ts` yang sudah deprecated di Next.js 16 saat proteksi rute auth dipasang di Fase D, serta menjaga komponen stateful klien di dalam `"use client"` + `<Suspense>` karena `cacheComponents: true` aktif di `next.config.ts`.
- **Alasan:** Mengikuti API resmi Next.js 16.5 agar build produksi tidak terhambat oleh fitur deprecated atau error prerender.

## ADR-004 — Keputusan Produk Terkunci

- Domain mandiri `zoolynk.htsolution.my.id`, ditautkan dari halaman Lab portofolio.
- Tidak menggunakan `SYSTEM_MAP.md`.
- Bahasa Indonesia saja.
- Tanpa Admin CMS UI.
- Pemetaan umur ke level awal: `<=4 -> 1`, `5-6 -> 2`, `>=7 -> 3`.
- Pengingat jeda bermain default `20` menit (rentang `10-60` menit).
