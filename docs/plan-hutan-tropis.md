# Rencana Map Baru — Wilayah 2: Hutan Tropis Indonesia

Dokumen rencana teknis untuk ekspansi peta ke-2 **Zoolynk** sesuai urutan roadmap di [product-requirements-document.md](file:///d:/project-hendrik/zoolynk/docs/product-requirements-document.md) (PRD §8 urutan 2).

---

## 1. Tujuan & Konsep Eksplorasi

- **Nama Wilayah:** Hutan Tropis Indonesia (`hutan-tropis-asia`)
- **Penjelajah:** Drone Alam Ramah Lingkungan / Perahu Sungai Kecil (bisa bergerak di atas tanah hutan, melintasi sungai, dan naik ke kanopi pohon untuk mengamati satwa arboreal).
- **5 Zona Bioma:**
  1. **Tepi Sungai Jernih** — area awal (*spawn*), air dangkal & bebatuan sungai.
  2. **Lantai Hutan Pakis** — semak pakis, akar banir, jamur hutan.
  3. **Kanopi Raksasa** — dahan pohon tinggi (mendorong penggunaan kontrol naik/turun 3D).
  4. **Air Terjun Batu** — tebing batu berlumut & kabut air terjun.
  5. **Rumpun Bambu** — zona teduh dengan batang bambu tinggi.

---

## 2. Daftar 10 Satwa Khas Indonesia

| No | ID | Nama | Kelompok | Zona Utama |
| --- | --- | --- | --- | --- |
| 1 | `orangutan` | Orangutan Kalimantan | Mamalia (Primata) | Kanopi Raksasa |
| 2 | `harimau-sumatra` | Harimau Sumatra | Mamalia | Lantai Hutan Pakis |
| 3 | `gajah-sumatra` | Gajah Sumatra | Mamalia | Tepi Sungai Jernih |
| 4 | `rangkong` | Burung Rangkong Badak | Burung | Kanopi Raksasa |
| 5 | `komodo` | Komodo | Reptil | Air Terjun Batu |
| 6 | `tapir` | Tapir Asia | Mamalia | Lantai Hutan Pakis |
| 7 | `bekantan` | Bekantan | Mamalia (Primata) | Tepi Sungai Jernih |
| 8 | `katak-pohon` | Katak Pohon Hijau | Amfibi | Rumpun Bambu |
| 9 | `kupu-sayap-burung` | Kupu-kupu Sayap Burung | Serangga | Rumpun Bambu |
| 10 | `elang-jawa` | Elang Jawa | Burung | Kanopi Raksasa |

Setiap satwa wajib memiliki:
- 3 slide `story` singkat dalam Bahasa Indonesia yang mengajarkan fakta sains terverifikasi (IUCN / ADW).
- 3 misi playable: 1 `mode-foto` (Mini Pokémon Snap) + 2 kuis berbasis cerita.
- Foto 2D asli berlisensi terbuka (`public/assets/cards/<id>.webp`) dari Wikimedia Commons.
- Model 3D `.glb` berlisensi CC0 / CC-BY (`< 10.000` tris) di `public/assets/hutan-tropis/`.

---

## 3. Arsitektur Multi-Map (Refactor Sebelum Implementasi)

Agar menambah Map 2..10 tidak menduplikasi `PlayClient.tsx` maupun komponen 3D:

1. **Registry Dunia (`src/lib/game/worlds/`):**
   - `types.ts`: interface `WorldConfig` (biome terrain builder, sky gradient colors, fog, explorer model/controls, zone labels for `ReefMap` -> `WorldMap`, ambient props).
   - `terumbu-karang.ts`: konfigurasi laut dangkal (yang sudah ada sekarang).
   - `hutan-tropis-asia.ts`: konfigurasi hutan hujan (terrain bukit hijau-tanah, sky dome langit pagi tropis, kabut hangat, prop pohon/pakis/bambu/batu sungai).
2. **Audio Sprite per Wilayah:**
   - `scripts/export-voice-script.mts` dan `scripts/parse-elevenlabs.mts` menerima parameter `--region=hutan-tropis-asia` untuk menghasilkan `docs/voice-script-hutan-tropis.md` dan `public/assets/voice/hutan-tropis-asia.{mp3,json}`.
3. **Budget & Validasi Otomatis:**
   - `npm run validate:content` memvalidasi seluruh 10 satwa baru (fakta HTTPS, minimal 2 slide cerita, minimal 2 misi).
   - `npm run check:budget` memastikan total aset `public/assets/hutan-tropis/` tetap `< 8 MB`.
