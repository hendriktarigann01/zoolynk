# Arah UI Zoolynk

Aturan keras untuk semua komponen UI. Sumber: keputusan Pak Arif (22 Des 2026) — "tidak terlalu banyak teks informasi dan jangan terlalu AI slop seperti game indie lainnya".

## Teks

- Label 1–3 kata. Anak belum bisa baca; andalkan ikon + narasi suara.
- Tidak ada paragraf penjelasan, tooltip panjang, atau kartu sambutan berisi 4 baris deskripsi.
- Copy santai, kalimat perintah singkat: "Ketuk hewannya", "Amati", "Coba lagi". Bukan "Selamat datang di petualangan seru!"

## Yang dilarang (pola AI-slop)

- Glassmorphism, glow, gradient ungu-biru, badge "AI-powered".
- Grid fitur 3 kolom, hero + 3 CTA, shadow bertumpuk, animasi masuk per elemen.
- Emoji sebagai ikon.
- Border/permukaan yang berbeda-beda gaya dalam satu layar.

## Yang dipakai

- Satu aksi utama per layar. Tombol besar (min 56–64 px), jarak lebar, kontras tinggi.
- Satu skala radius (rounded-[2rem] kartu, rounded-full pil, rounded-3xl tombol).
- Satu warna aksen (`sea`), aksen kedua sedikit (`coral`), netral `foam`/`ink`.
- Border 2 px + shadow bawah solid (`shadow-[0_6px_0_0_var(--color-ink)]`) = gaya "stiker" konsisten.
- Warna bukan satu-satunya pembawa makna (ikon/teks selalu ada).
- Karakter 3D jadi fokus; UI mengambang di tepi, tidak menutupi scene.

## Aset

Aset 3D/audio yang belum bisa dibuat **di-skip**. Semua hewan memakai placeholder
(mesh primitif + tekstur warna) sampai aset asli ada. Tidak ada teks "placeholder"
di UI anak — cukup di data (`placeholder: true`).
