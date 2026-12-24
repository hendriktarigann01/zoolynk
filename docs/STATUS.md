# Zoolynk — Status Proyek

Dokumen kondisi nyata per 26 Desember 2026 (kode di repo `D:\project-hendrik\zoolynk`, branch `master`, bekerja lokal tanpa backend).

Acuan: `docs/product-requirements-document.md` (PRD v1.0).

---

## 1. Ringkasan posisi

| Item | Status |
| --- | --- |
| Bentuk proyek | Opsi B — semua logic jalan lokal di browser (`localStorage`), tanpa Supabase |
| Supabase | **Ditunda** (keputusan Pak Arif). Folder `supabase/` ada tapi kosong-makna: belum ada migrasi, skema, RLS |
| Aset 3D/audio | **Di-skip**. Semua hewan pakai placeholder primitif (mesh three.js + tekstur canvas) |
| Tahap PRD tercapai | Tahap 2 (inti permainan, 1 wilayah) + sebagian tahap 4 (orang tua) |
| Verifikasi terakhir | `tsc` 0 error, `lint` 0, unit 12/12, e2e 2/2, `build` sukses, `validate:content` lolos 5 hewan (1 peringatan) |

---

## 2. Yang SUDAH ada (kondisi sekarang)

### 2.1 Rute aplikasi

| Rute | Isi |
| --- | --- |
| `/` | Home: pilih profil anak (kalau >1), tombol Main / Koleksi / Orang tua. Kalau belum ada profil → tombol "Mulai" ke `/orang-tua` |
| `/play` | Loop permainan: Cari → Amati → Misi → Koleksi, 3D placeholder, break sheet |
| `/koleksi` | Buku koleksi: kartu hewan milik profil aktif, kartu terkunci "?" |
| `/orang-tua` | Area orang tua: CRUD profil anak, PIN gate, slider jeda waktu, reset level per kemampuan, hapus profil |

### 2.2 Logika permainan (murni, ada unit test)

| Berkas | Isi |
| --- | --- |
| `src/lib/game/adaptation.ts` | 3 sukses berturut tanpa petunjuk → naik level; 2 gagal berturut → turun (tanpa pemberitahuan); diam 15 dtk → petunjuk; `startLevelForAge` (≤4→1, 5–6→2, ≥7→3); clamp level 1–3 |
| `src/lib/game/mission-select.ts` | `isMissionEligible` (cek `requires` aset), `selectMission` (filter level, anti-ulang misi terakhir, bobot favorit 1–4×), `buildChoices` (level 1→2 pilihan, 2→3, 3→4) |
| `src/lib/game/profiles.ts` | Factory profil anak: nickname (maks 12), avatar, umur; `emptySkills` 5 kemampuan |
| `src/lib/game/store.ts` | Zustand + persist localStorage (`zoolynk.state.v2`): multi profil, progres per profil, koleksi, favorit, skill, sesi (playMs, lastBreakAt, reminderMinutes), PIN |
| `src/lib/game/avatar.ts` | Glyph avatar (★ ● ◆ ▲ ⬢ ■) |
| `src/lib/game/useHydrated.ts` | Hindari render state persist sebelum hydration |
| `src/lib/game/useSpeech.ts` | Narasi `speechSynthesis` bahasa `id-ID`, tombol bisu |

### 2.3 Konten

| Berkas | Isi |
| --- | --- |
| `src/lib/content/loader.ts` | `loadRegions`, `loadRegion`, `loadRegionAnimals`, `visibleFacts` (hanya `verified` + ada sumber + tanggal) |
| `src/lib/content/regions/terumbu-karang.ts` | 1 wilayah + **5 hewan**: ikan badut, penyu hijau, gurita, bintang laut, hiu karang sirip hitam. Total **15 misi** lintas 6 tipe. Semua hewan `placeholder: true`, `assets: []` |

Fakta ber-source: IUCN/ADW belum dicek lewat API; yang ada saat ini **4 hewan punya fakta `verified`** bersumber animaldiversity.org (diambil manual 22 Des 2026), hiu belum punya fakta (lihat §4).

### 2.4 Komponen UI

| Berkas | Isi |
| --- | --- |
| `components/game/Scene.tsx` | Canvas R3F, kamera, fog, cahaya, `dpr` dibatasi 1–1.6 |
| `components/game/ReefBackdrop.tsx` | Dasar laut, batu, koral, silhouette |
| `components/game/PlaceholderAnimal.tsx` | Ikan low-poly: tekstur strip (canvas), ekor bergerak, sirip, mata |
| `components/game/MissionPanel.tsx` | Dispatcher per tipe misi + idle-hint timer 15 detik |
| `components/game/missions/*.tsx` | 6 view: `ChoiceMission`, `CamouflageMission`, `TrackMission`, `ParentMission`, `PhotoMission`, `SoundMission` |
| `components/game/BreakSheet.tsx` | Ajakan istirahat setelah batas waktu |
| `components/ui/BigButton.tsx` | Tombol besar (min 64px), 4 tone, shadow solid |

### 2.5 Skrip & tooling

| Item | Isi |
| --- | --- |
| `npm run dev` / `build` / `start` / `lint` | Next 16.5 (Turbopack) |
| `npm test` | Vitest, `tests/adaptation.test.ts` + `tests/mission-select.test.ts` (12 test) |
| `npm run test:e2e` | Playwright, viewport 390×844, 2 skenario (profil→main→koleksi; PIN gate) |
| `npm run validate:content` | Validator konten: fakta verified wajib sumber+tanggal, `unverified` dilarang tayang, jawaban harus ada di opsi, min 2 opsi |
| `scripts/validate-content.test.ts` | File kosong sisa scaffolding — belum dipakai (lihat §4) |

### 2.6 Dokumentasi

| Berkas | Isi |
| --- | --- |
| `docs/product-requirements-document.md` | PRD v1.0 (tidak diubah) |
| `docs/ui-direction.md` | Aturan UI anti-AI-slop: label 1–3 kata, satu aksi per layar, radius/border/shadow konsisten, larangan glassmorphism/gradient/emoji |
| `docs/shots/*.png` | Screenshot home, play, misi |
| `.hermes/plans/2026-12-22_164926-zoolynk-plan.md` | Rencana induk 7 fase + catatan keputusan (tanpa SYSTEM_MAP, aset skip, UI direction) |

### 2.7 Keputusan yang sudah dikunci

- Proyek berdiri sendiri, host sendiri, domain `zoolynk.htsolution.my.id`, hanya ditautkan dari halaman Lab portfolio (bukan digabung).
- Tidak pakai `SYSTEM_MAP.md`.
- Semua angka PRD bertanda **(usulan)** diadopsi: batas umur 3–4→1 / 5–6→2 / 7–12→3, jeda 20 menit (range 10–60).
- Tanpa admin UI, tanpa mengubah kode permainan untuk menambah hewan.
- Bahasa Indonesia saja.

---

## 3. Progres vs tabel tahapan PRD (sedikit demi sedikit, sejujurnya)

### Tahap 0 — Uji aset → **belum dikerjakan** (di-skip atas keputusan Anda)

Belum ada satu GLB AI, belum ada pengukuran fps di HP, belum ada audit anatomi. Semua visual masih placeholder. Konsekuensi: target "≥30fps di HP kelas bawah" dan "≤10.000 segitiga" **belum terbukti sama sekali**.

### Tahap 1 — Fondasi → **~35%**

| Syarat | Status |
| --- | --- |
| Skema 8 tabel + RLS | ❌ belum ada (ditunda bersama Supabase) |
| Akun orang tua (daftar/masuk) | ❌ |
| Profil anak (nama panggilan, avatar, umur) | ✅ lokal, di `/orang-tua` |
| Mode tamu + migrasi tamu→akun | ❌ (tidak relevan sampai ada akun) |
| Pemilih umur saat pertama main | ✅ ada di form tambah anak (stepper + "tahun") |

### Tahap 2 — Inti permainan → **~90%**

| Syarat | Status |
| --- | --- |
| Cari → Amati → Misi → Koleksi | ✅ (Amati masih berupa tombol "Sudah", belum mekanik mendekat) |
| Satu hewan bisa ditamatkan di HP | ⚠️ jalan di browser mobile viewport; belum diuji di HP fisik |
| Satu wilayah dimuat 1 permintaan | ✅ (statis di bundel, 0 request jaringan) |
| Progres dikirim di akhir misi | ✅ (tulis localStorage di `recordOutcome`) |

### Tahap 3 — Terumbu karang → **~45%**

| Syarat | Status |
| --- | --- |
| 5 hewan | ✅ |
| 10 hewan | ❌ baru 5 |
| 6 variasi misi | ✅ 6 view ada; `tebak-suara` belum pernah tawis karena semua hewan `assets: []` (aturan `requires: ["audio"]` sudah benar) |
| Penyesuaian tingkat | ✅ kode + unit test; belum diuji lebih dari 1 hari sesi nyata |
| Uji bersama anak | ❌ |
| Muat <8MB, ≥30fps, <10k tris | ❌ belum diukur |

### Tahap 4 — Orang tua → **~70%**

| Syarat | Status |
| --- | --- |
| Ringkasan belajar | ⚠️ parsial: kartu koleksi + level terlihat, belum ada ringkasan "berapa menit, berapa hewan" |
| Pengaturan waktu 10–60 menit | ✅ slider (step 5) |
| Pemandu ajak istirahat, misi tak dipotong | ✅ BreakSheet muncul setelah misi selesai (`phase === "koleksi"`), bukan di tengah misi |
| Verifikasi ulang (reauth) | ⚠️ pengganti lokal: PIN 4 angka sebelum masuk area orang tua; belum ada "minta PIN tiap aksi" |
| Reset tingkat | ✅ per kemampuan per anak |
| Hapus profil + seluruh data | ✅ hapus dari store; tidak ada data server yang perlu dihapus |

### Tahap 5 — Rilis → **0%**

Belum ada deploy, belum ada domain, belum ada PR ke portfolio, belum ada audit fakta/lisensi/privasi formal, belum ada consent UU PDP.

### Tahap 6 — Perluasan → **0%**

Baru 1 wilayah. 9 wilayah sisanya belum.

---

## 4. Yang BELUM dikerjakan (daftar lengkap)

### 4.1 Backend (ditunda atas permintaan Anda)

- Proyek Supabase + `.env.local` (URL, anon, service key)
- 8 migrasi tabel: `regions`, `animals`, `animal_facts`, `assets`, `missions`, `child_profiles`, `progress`, `skill_levels`
- RLS semua tabel + uji isolasi antar akun (gate PRD tahap 1 belum bisa dibuktikan)
- Index `parent_id`, `profile_id`, `region_id`, `animal_id`
- `parent_id` denormalisasi di tabel anak
- Auth Supabase (daftar/masuk/keluar), middleware rute `/orang-tua`
- Consent orang tua (UU PDP) + layar persetujuan
- Endpoint `POST /api/progress` (satu kiriman per misi), `POST /api/guest/migrate`
- Service key hanya di server, tidak di bundel klien
- Ganti `store.ts` dari localStorage ke Supabase lewat satu interface

### 4.2 Konten & fakta

- **Hiu karang sirip hitam belum punya fakta terverifikasi** → kartunya tayang tanpa fakta, validator memberi peringatan. Perlu Anda isi faktanya (sumber ADW kosong saat saya fetch, saya tidak mau menulis fakta tanpa sumber).
- Sisa 5 hewan terumbu karang untuk mencapai 10.
- 9 wilayah lain (hutan tropis Asia, sungai/danau/rawa, savana Afrika, Amazon, gurun, hutan sedang/pegunungan, kutub, Australia/Oseania, laut dalam).
- Target 100 hewan — baru 5.
- Fakta harus dari IUCN + ADW dengan `source_url`, `checked_at`, `status`; semua 4 fakta existing baru dari ADW.
- Perlu pemeriksaan ketentuan penggunaan data IUCN/ADW sebelum rilis (PRD §8).

### 4.3 Aset (di-skip)

- 0 model GLB asli, 0 animasi (`idle`/`move`/`unique`), 0 rekaman suara hewan.
- Belum ada bucket Storage Supabase, belum ada pipeline kompresi (Meshopt/Draco), belum ada `check-budget` ≤8MB di CI.
- Belum ada lisensi tercatat untuk aset.
- Narasi saat ini pakai `speechSynthesis` browser (gratis, kualitas tergantung perangkat), belum TTS pra-render.
- Karena tidak ada audio, misi `tebak-suara` tidak pernah muncul (disengaja, sudah ada guard).

### 4.4 Mekanik permainan yang masih disederhanakan

- **Fase Amati** masih tombol "Sudah", belum "dekati perlahan lalu lihat perilaku" (PRD §5).
- **Fase Cari** belum pakai suara/jejak/gerakan sebagai petunjuk; baru ketuk hewan yang terlihat.
- Hewan yang muncul selalu `animals[0]` sesuai urutan data (index), belum dipilih acak/berdasarkan favorit wilayah.
- Belum ada "wilayah favorit lebih sering ditawarkan" — yang ada baru favorit **hewan** dalam pemilihan misi.
- Timer jeda: pengecekan tiap 5 detik dan baru muncul saat misi selesai; tidak ada hard-stop, anak bisa "Sebentar lagi" berulang.
- Total `playMs` dihitung dari interval 5 detik selama `/play` terbuka (bukan waktu fokus nyata).

### 4.5 Non-fungsional & QA

- Belum diuji di HP Android kelas menengah-bawah (fps, memori, waktu muat pertama).
- Belum ada ukuran bundle/aset; belum ada Lighthouse.
- Belum ada CI (GitHub Actions) — semua perintah masih manual.
- Belum ada uji RLS SQL (karena belum ada Supabase).
- Belum ada uji bersama 3 anak (PRD §16).
- Belum ada `docs/privacy-checklist.md`, `docs/perf-log.md`, `docs/asset-sources.md`, `docs/decisions.md`, `docs/region-runbook.md`, `docs/spike-0-report.md` (semua disebut di plan, belum dibuat).
- `scripts/validate-content.test.ts` = file kosong sisa scaffolding; harus dihapus atau diisi.
- Belum ada error boundary / loading state khusus untuk kegagalan aset (PRD §13 "tombol coba lagi" belum relevan karena aset statis).

### 4.6 Rilis

- Deploy (Vercel) + domain `zoolynk.htsolution.my.id` + HTTPS.
- Kartu di `my-portfolio-v2/src/app/lab/page.tsx` (butuh `external` link, `target="_blank"`).
- Audit fakta, audit lisensi, checklist privasi, revisi hukum UU 27/2022.
- README masih default `create-next-app`.

---

## 5. Risiko terbuka (jujur)

| Risiko | Kenapa sekarang berisiko |
| --- | --- |
| Semua data di `localStorage` | Hilang kalau user bersihkan browser / ganti HP. Tidak bisa pindah perangkat. Tidak ada backup. Ini **fitur "progres anak"** yang rapuh sampai Supabase ada |
| Tanpa aset asli | Game terlihat seperti prototipe, dan klaim "edukasi" bertumpu pada fakta teks saja |
| `tebak-suara` tidak pernah tayang | Satu dari 6 variasi misi praktis mati sampai audio ada |
| Hiu tanpa fakta | Kartu koleksi menampilkan teks kosong |
| Belum ada yang diuji di HP | Angka 30fps/8MB di PRD masih asumsi |
| PIN disimpan plaintext di localStorage | Cukup untuk pembatasan anak, bukan keamanan sungguhan |

---

## 6. Cara menjalankan

```bash
cd D:/project-hendrik/zoolynk
npm run dev            # dev server (playwright pakai port 3100)
npm test               # 12 unit test
npm run test:e2e       # 2 skenario Playwright (butuh dev server / auto-start)
npm run lint
npm run build
npm run validate:content
```

Alur manual: buka `/` → "Mulai" → `/orang-tua` tambah anak → kembali → "Main".

---

## 7. Urutan lanjut yang saya sarankan

1. **Isi fakta hiu** (1 fakta verified) → validator bersih tanpa peringatan.
2. **Supabase** (skema, RLS, auth, ganti `store.ts` di balik satu interface) — ini yang membuka gate tahap 1 dan membuat progres tidak rapuh.
3. **Aset fase 0** (1 hewan GLB → ukur fps di HP) sebelum menambah hewan ke-6..10.
4. **Mekanik Amati** dinaikkan dari tombol jadi pendekatan nyata (butuh sedikit 3D, bukan aset baru).
5. **Deploy + kartu Lab** supaya ada sesuatu yang bisa dibuka orang lain.
6. **Wilayah 2–10** dengan runbook yang sama.
