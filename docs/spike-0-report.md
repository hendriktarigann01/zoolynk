# Laporan Spike Tahap 0 — `ikan-badut`

Tanggal: 24 Desember 2026  
Berkas uji: `public/assets/terumbu-karang/ikan-badut.glb`

---

## 1. Angka Terukur (dari `npm run check:budget`)

| Metrik | Target PRD §13 | Hasil Terukur | Status |
| --- | --- | --- | --- |
| Ukuran GLB | `<= 1 MB` | `4.344 bytes` (~4,2 KB) | Lolos |
| Jumlah segitiga | `<= 10.000` tris | `18` tris | Lolos |
| Klip animasi | `idle`, `move`, `unique` | `idle`, `move`, `unique` | Lolos |
| Total unduhan wilayah | `< 8 MB` | `4.344 bytes` | Lolos |

## 2. Yang Masih Menunggu Uji Manual / Perangkat

- [ ] **Uji FPS di HP Android kelas menengah-bawah** (`>= 30 fps` via Chrome USB remote debugging — belum diuji karena belum ada perangkat Android fisik terhubung).
- [ ] **Audit anatomi & model AI final + Blender** (mengganti GLB spike internal dengan model kartun final berlisensi komersial yang diperiksa terhadap foto rujukan *Amphiprion ocellaris*).
- [ ] **Rekaman suara hewan asli CC0/CC BY** (mengaktifkan `audioUrl` dan aset `"audio"` pada hewan yang relevan).
