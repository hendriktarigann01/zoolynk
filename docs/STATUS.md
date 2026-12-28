# Zoolynk — Status Proyek

Dokumen kondisi nyata per 25 Desember 2026 (kode di repo `D:\project-hendrik\zoolynk`, branch `master`).

Acuan: `docs/product-requirements-document.md` (PRD v1.0) dan `docs/decisions.md`.

---

## 1. Ringkasan posisi

| Item | Status |
| --- | --- |
| Bentuk proyek | Hybrid Opsi 1 (ADR-001): konten terstruktur statis di repo + validasi CI; Supabase untuk Auth, Storage aset, dan 4 tabel dinamis (`parent_consents`, `child_profiles`, `progress`, `skill_levels`) |
| Fase selesai | Fase A (Stabilisasi), Fase B (Onboarding Tamu + Siluet 3D), Fase C (Pipeline GLB/Audio + Spike `ikan-badut.glb` + Budget Gate), Fase D (Skema SQL + RLS + `src/proxy.ts` + Auth `/daftar` & `/masuk` + API + Ringkasan Orang Tua) |
| Yang masih menunggu eksternal | 1) Uji FPS fisik di HP Android kelas menengah-bawah; 2) Jalankan `supabase/migrations/full_setup.sql` di SQL Editor Supabase (atau `DATABASE_URL` + `npm run db:migrate`) lalu `npm run db:verify`; 3) Fase E (uji 3 anak) & Fase F (deploy Vercel + kartu Lab) |

---

## 2. Kondisi Fase C & Fase D saat ini

### 2.1 Fase C & Open Map 3D — 20 Spesies, 36 Model GLB Bertekstur Realistis, & Audio Sprite
- **Open Map 3D, Kolisi Solid, & Peta Interaktif (`src/lib/game/reef-world.ts`, `src/lib/game/reef-props.ts`, `PlayClient.tsx`, `ExplorerSub.tsx`, `WorldAnimal.tsx`, `ReefMap.tsx`):** **20 spesies** Terumbu Karang hidup bersamaan di 5 zona (*Laguna Anemon*, *Taman Koral*, *Padang Lamun*, *Gua Karang*, *Tepi Laut Dalam*) dengan gerak berenang 3D (naik/turun via `Space`/`E`/`Shift`/`Q`/`C` & tombol `Naik`/`Turun`), batas tepi halus ke kabut laut (`SOFT_EDGE_RADIUS = 64`, `REEF_RADIUS = 72`) dengan dasar laut `r=320` & prop tepi/luar, kolisi benda padat (batu, karang, kima, anemon, kapal selam, sesama hewan), serta minimap + modal peta penuh interaktif (`ReefMap`) yang menampilkan status `Belum`/`Sudah` dan navigasi ketuk.
- **Perbaikan Misi & Mini-Game Ekosistem (`PlayClient.tsx`, `TouchJoystick.tsx`, `ForageMission.tsx`):** Mengganti misi `mode-foto` (*Jepret Foto*) dengan mini-game interaktif **Tangkap Pakan** (`tangkap-pakan` — ketuk 3 makanan alami sambil menghindari plastik/jaring/sampah laut), mengunci episode saat menekan `Misi`, dan membatasi lebar tombol `Amati {nama}` agar joystick tetap `112×112 px`.
- **36 Model GLB Bertekstur Realistis + GPU Swim Shaders (`scripts/fetch-3d-assets.mts`, `src/lib/game/model-tuning.ts`, `AnimalModel.tsx`, `FishSchools.tsx`):** Seluruh 20 hewan utama (termasuk gurita murni `blue-ringed-octopus` tanpa tong kayu/kertas dan 10 spesies baru), 7 spesies ikan terumbu karang NPC (36 kawanan = 216 ikan bertekstur, menghapus total ikan kerucut `ConeGeometry`), paus bungkuk, ubur-ubur, koral Smithsonian, dan batu karang menggunakan model `.glb` bertekstur realistis (`CC0-1.0` / `CC-BY-4.0` / `CC-BY-3.0`, `3.88 MB` total, semua `<= 8.960` tris) dengan normalisasi orientasi `+Z` depan / `+Y` atas dan animasi renang vertex-shader GPU / skeletal `AnimationMixer`.
- **Grafik Stylized Indie, AI Ikan Halus, HUD PlayStation, & 20 Foto 2D Asli (`Scene.tsx`, `UnderwaterAtmosphere.tsx`, `DiveTransition.tsx`, `WorldAnimal.tsx`, `AnimalModel.tsx`, `FishSchools.tsx`, `PlayClient.tsx`, `KidAvatar.tsx`):**
  - Terumbu 3D memakai terrain pasir berkontur, *sky dome* gradasi laut, *caustics* air, *ACESFilmicToneMapping* + antialiasing, transisi menyelam (`DiveTransition`), serta menghapus cincin prototipe di bawah hewan.
  - Ikan & NPC berenang dengan steering AI penghindar batu halus, *banking/pitch*, dan animasi seluruh anggota koloni.
  - HUD memakai gaya PlayStation (joystick kiri, panah ikon naik/turun kanan, tombol `Amati` di tengah), ikon penuh `lucide-react`, avatar anak ilustrasi (`KidAvatar`), scrollbar kustom `.zoolynk-scroll`, kartu `Amati` & kuis yang tidak menutupi hewan 3D (dok kanan di desktop), serta **20 foto asli Wikimedia Commons** di cerita dan `/koleksi`.
  - Rencana Map 2 (**Hutan Tropis Indonesia**) terdokumentasi di `docs/plan-hutan-tropis.md`.
- **Pipeline Suara ElevenLabs (`docs/voice-script-elevenlabs.md`, `scripts/export-voice-script.mts`, `scripts/parse-elevenlabs.mts`, `scripts/build-voice-assets.mts`):** 55 kalimat inti (2.864 karakter, murni siap copy-paste) di-generate via ElevenLabs dan di-parse dengan Viterbi DP forced alignment (`npm run voice:parse`) menjadi **55/55 klip ElevenLabs** di audio sprite `public/assets/voice/terumbu-karang.mp3` (`737.901 bytes`), dilengkapi efek suara Web Audio bawah air (`useSfx.ts`).
- `src/lib/content/budget.ts` & `scripts/check-budget.mts` (`npm run check:budget`) memverifikasi ukuran wilayah `< 8 MB` dan segitiga model `<= 10.000`.
- `src/components/game/AnimalModel.tsx` memuat GLB lewat `useGLTF` / `useAnimations` dengan fallback ke `PlaceholderAnimal`.
- `src/lib/game/useAudio.ts` menangani pemutaran audio hewan dengan fallback narasi suara.
- `docs/asset-sources.md` & `docs/spike-0-report.md` mencatat lisensi dan metrik terukur (FPS HP fisik ditandai belum diuji).

### 2.3 Ekspansi Multi-Dunia — 3 Wilayah, 60 Spesies, & 96 Model GLB
- **Arsitektur Multi-Dunia (`src/lib/game/worlds/`, `WorldAtmosphere.tsx`, `WorldBackdrop.tsx`, `AmbientLife.tsx`, `ExplorerVehicle.tsx`, `WorldMap.tsx`, `WorldTransition.tsx`):** Peta dan komponen 3D kini sepenuhnya deklaratif lewat `WorldConfig` (`terumbu-karang`, `hutan-tropis-asia`, `sungai-danau-rawa`), mendukung kendaraan penjelajah berbeda (Kapal Selam, Drone Rimba, Perahu Sungai) serta gerak `swim`, `ground`, `surface`, dan `fly`.
- **Hutan Tropis Indonesia (`hutan-tropis-asia`, 20 Spesies, `3.09 MB`):** 20 hewan rimba (*Harimau Sumatra*, *Gajah Sumatra*, *Badak Jawa*, *Beruang Madu*, *Macan Kumbang*, *Rusa Timor*, *Babi Hutan*, *Monyet Ekor Panjang*, *Komodo*, *Elang Jawa*, *Burung Tukan*, *Burung Nuri*, *Burung Hantu Hutan*, *Burung Kolibri*, *Merpati Zamrud*, *Ular Sanca Batik*, *Bunglon Hutan*, *Kupu Sayap Burung*, *Belalang Sembah*, *Lebah Hutan*), Drone penjelajah, 16 kawanan kupu-kupu, 12 kawanan burung kanopi, serta 60 kartu foto Wikimedia (`3.14 MB`).
- **Sungai & Rawa (`sungai-danau-rawa`, 20 Spesies, `2.01 MB`):** 20 hewan perairan & rawa (*Buaya Muara*, *Ikan Arwana*, *Ikan Sumpit*, *Ikan Gurame*, *Lele Raksasa*, *Ikan Gabus*, *Ikan Pelangi Papua*, *Ikan Betok*, *Ikan Cupang*, *Ikan Koi*, *Ikan Piranha*, *Ikan Diskus*, *Ikan Manfish*, *Ikan Belalai Gajah*, *Ikan Aligator*, *Berang-Berang*, *Katak Rawa*, *Itik Belibis*, *Axolotl*, *Capung Rawa*), Perahu penjelajah di permukaan air `y = 1.65`, dan 24 kawanan ikan sungai.
- **Naskah Suara ElevenLabs Siap Copy-Paste (`docs/voice-script-*.md`):** Diekspor murni oleh `npm run voice:export` untuk *Terumbu Batch 1* (55 baris), *Terumbu Batch 2* (50 baris), *Hutan Tropis* (101 baris), dan *Sungai & Rawa* (101 baris).

### 2.2 Fase D — Supabase Opsi 1, Auth, RLS & API
- `supabase/migrations/0001_init.sql` & `0002_rls.sql`: 4 tabel (`parent_consents`, `child_profiles`, `progress`, `skill_levels`) dengan `parent_id` terdenormalisasi, index PRD §11, dan kebijakan RLS `parent_id = auth.uid()`.
- `supabase/tests/rls_test.sql`: skrip uji isolasi antar akun orang tua, blokir `anon`, dan cascade hapus profil.
- `src/lib/supabase/{config,browser,server,admin}.ts`: klien Supabase; `SUPABASE_SERVICE_ROLE_KEY` hanya di `admin.ts`.
- `src/proxy.ts`: konvensi Next.js 16.5 pengganti `middleware.ts` untuk refresh sesi dan proteksi `/orang-tua` serta `/api/*` saat Supabase aktif (degradasi bersih ke mode tamu/lokal bila `.env.local` belum diisi).
- `/daftar` & `/masuk`: form autentikasi orang tua, persetujuan UU PDP wajib centang sebelum daftar, dan migrasi tamu idempoten (`POST /api/guest/migrate`).
- `POST /api/progress`: satu kiriman di akhir misi.
- `POST/DELETE /api/parent/profile`: pengaturan orang tua & hapus profil/akun dengan re-autentikasi kata sandi.
- `/orang-tua`: ringkasan belajar (`X / 5 hewan · Y menit`, level per kemampuan), pengaturan jeda 10–60 menit, PIN lokal, serta kontrol `Keluar` / `Hapus akun` saat login Supabase.

---

## 3. Langkah Berikutnya (Fase E & Fase F)

1. Sambungkan proyek Supabase (`.env.local`), jalankan `0001_init.sql`, `0002_rls.sql`, dan uji `supabase/tests/rls_test.sql`.
2. Lakukan uji FPS di HP Android fisik + lengkapi model GLB & rekaman suara hewan asli berlisensi CC0/CC BY.
3. Tambah hewan ke-6..10 di `terumbu-karang.ts` dan jalankan uji bersama 3 anak (`docs/user-test-log.md`).
4. Audit UU PDP, CI GitHub Actions, deploy `zoolynk.htsolution.my.id`, dan tambahkan kartu Lab di `my-portfolio-v2`.
