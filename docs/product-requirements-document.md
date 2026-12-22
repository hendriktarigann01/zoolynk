# PRD Zoolynk

Muhammad Hendrik Tarigan · Versi 1.0 · 22 Desember 2026

Dokumen acuan pengembangan dari awal sampai rilis. Nama produk masih nama kerja. Butir bertanda **(usulan)** belum diputuskan dan dapat diubah.

## 1. Ringkasan

Zoolynk adalah game edukasi hewan 3D berbasis web. Anak berperan sebagai peneliti: mencari hewan di habitatnya, mengamati perilakunya, menjalankan misi, lalu mengoleksinya di buku catatan. Proyek ditampilkan di halaman Lab pada htsolution.my.id.

## 2. Tujuan

- Anak mengenal hewan, makanan, habitat, dan satu perilaku unik tiap hewan melalui pengamatan, bukan hafalan.
- Tingkat misi menyesuaikan kemampuan tiap anak.
- Menjadi karya portofolio yang matang secara desain dan teknis.

**Di luar cakupan:** chat, iklan, pembelian dalam aplikasi, papan peringkat antar anak, dan unggahan konten oleh pengguna.

## 3. Pengguna

| Pengguna | Kebutuhan |
| --- | --- |
| Anak di bawah usia sekolah sampai usia sekolah | Kontrol sederhana, panduan suara, teks minimal |
| Orang tua | Akun, profil anak, ringkasan belajar, pengaturan waktu |
| Tamu | Langsung mencoba tanpa mendaftar |

## 4. Alur awal

1. Halaman pembuka menyediakan **Main sebagai tamu**, **Daftar**, dan **Masuk**.
2. Pendaftaran dan masuk dilakukan oleh orang tua. Satu akun dapat memiliki beberapa profil anak.
3. Saat pertama bermain, anak memilih umur lewat angka besar yang dibacakan suara.
4. Progres tamu disimpan di browser dan dipindahkan ke akun saat orang tua mendaftar.

Data profil anak hanya nama panggilan, avatar, dan umur.

## 5. Alur permainan

**Pilih wilayah → Cari → Amati → Jalankan misi → Koleksi**

1. **Cari:** temukan hewan lewat suara, jejak, atau gerakan.
2. **Amati:** dekati perlahan dan lihat perilakunya.
3. **Misi:** jawab satu pertanyaan atau selesaikan satu tantangan.
4. **Koleksi:** kartu hewan masuk ke buku catatan.

### Variasi misi

| Misi | Cara bermain | Kemampuan |
| --- | --- | --- |
| Petak umpet kamuflase | Temukan hewan yang menyamar | Mencari |
| Tebak suara | Pilih hewan pemilik suara | Mendengar |
| Cocokkan jejak | Pasangkan jejak dengan hewan | Mencocokkan |
| Beri makan | Pilih makanan yang tepat | Mengenali |
| Antar ke induk | Bawa anak hewan ke induknya | Mencocokkan |
| Mode foto | Potret perilaku yang diminta | Mengamati |

Misi hanya dipakai bila sesuai dengan hewannya. Contohnya, misi suara tidak diberikan untuk hewan tanpa suara yang dapat direkam.

## 6. Tingkat dan penyesuaian

Umur hanya menentukan titik awal **(usulan batas umur)**.

| Tingkat | Titik awal | Bentuk misi |
| --- | --- | --- |
| 1 | 4 tahun ke bawah | Satu sentuhan, 2 pilihan, penuh panduan suara |
| 2 | 5 sampai 6 tahun | Mencari dan mencocokkan, 3 pilihan |
| 3 | 7 tahun ke atas | Misi bertahap dengan petunjuk, 4 pilihan |

Penyesuaian memakai aturan di kode, tanpa AI, dan dihitung per kemampuan:

- Tiga kali berhasil berturut-turut tanpa petunjuk: naik satu tingkat.
- Dua kali gagal berturut-turut: turun satu tingkat tanpa pemberitahuan.
- Diam 15 detik: pemandu memberi contoh.
- Misi atau wilayah favorit lebih sering ditawarkan, dengan variasi lain tetap muncul.

Sistem tidak memberi label kemampuan kepada anak. Orang tua dapat mengatur ulang tingkat.

## 7. Waktu bermain

Durasi bebas. Setelah **20 menit (usulan)**, karakter pemandu mengajak beristirahat. Orang tua dapat mengatur jeda antara 10 sampai 60 menit. Misi yang sedang berjalan tidak dipotong.

## 8. Konten

### Cakupan

Target akhir mencakup semua benua dan samudra serta semua kelompok utama: mamalia termasuk primata, burung, reptil, amfibi, ikan, serangga, dan invertebrata lain. Target katalog awal adalah **100 hewan wakil**, sekitar 10 per wilayah, dan terus bertambah. Menambah hewan tidak boleh memerlukan perubahan kode permainan.

### Urutan pengerjaan

| Urutan | Wilayah |
| --- | --- |
| 1 | Terumbu karang (cetakan untuk wilayah lain) |
| 2 | Hutan tropis Asia, termasuk Indonesia |
| 3 | Sungai, danau, dan rawa |
| 4 | Savana Afrika |
| 5 | Hutan Amazon |
| 6 | Gurun |
| 7 | Hutan beriklim sedang dan pegunungan |
| 8 | Kutub |
| 9 | Australia dan Oseania |
| 10 | Laut dalam |

Hewan wilayah pertama **(usulan)**: ikan badut, penyu hijau, gurita, bintang laut, dan hiu karang sirip hitam. Lima hewan berikutnya melengkapi wilayah ini setelah cetakan teruji.

### Fakta

Sumber utama adalah IUCN dan Animal Diversity Web. Setiap fakta menyimpan tautan sumber, tanggal pemeriksaan, dan status. Fakta yang belum diperiksa manual tidak boleh tayang, termasuk bila ditulis dengan bantuan AI. Ketentuan penggunaan data dari tiap sumber perlu diperiksa sebelum dipakai.

## 9. Visual, audio, dan aset

- **Gaya:** bentuk kartun, dengan proporsi, warna, dan ciri khas mengikuti hewan asli.
- **Aset:** model 3D, animasi, dan audio dibuat dengan AI.
- **Bahasa:** Indonesia, dengan narasi suara dan teks pendek.
- **Suara hewan (usulan):** rekaman asli berlisensi, karena suara buatan AI dapat mengajarkan hal keliru.

### Alur pemeriksaan aset

1. Buat model dengan AI.
2. Periksa anatomi (jumlah kaki, sirip, proporsi, warna) terhadap foto rujukan.
3. Pasang rangka dan animasi: diam, bergerak, dan satu perilaku unik.
4. Kompres dan uji di HP.
5. Catat alat pembuat dan lisensinya.
6. Tayangkan hanya bila lolos.

## 10. Teknologi

| Bagian | Pilihan |
| --- | --- |
| Aplikasi | Next.js (App Router), TypeScript, React |
| 3D **(usulan)** | Three.js melalui React Three Fiber |
| Antarmuka | Tailwind CSS, Framer Motion |
| Data, akun, aset | Supabase (PostgreSQL, Auth, Storage) |
| Format aset **(usulan)** | GLB dengan kompresi Meshopt atau Draco |
| Hosting | Belum ditentukan |

## 11. Model data

| Tabel | Isi utama |
| --- | --- |
| regions | Wilayah, urutan, status |
| animals | Nama, kelompok, wilayah, status |
| animal\_facts | Fakta, sumber, tanggal periksa |
| assets | Hewan, jenis, lokasi berkas, lisensi, status periksa |
| missions | Hewan, jenis misi, tingkat, konfigurasi |
| child\_profiles | parent\_id, nama panggilan, avatar, umur |
| progress | parent\_id, profil, hewan, status koleksi |
| skill\_levels | parent\_id, profil, kemampuan, tingkat, hitungan beruntun |

### Aturan akses dan efisiensi

- RLS aktif di semua tabel. Konten publik hanya dapat dibaca bila berstatus tayang.
- Data anak hanya dapat diakses akun orang tuanya. parent\_id disimpan langsung di tiap tabel anak agar kebijakan RLS tidak memerlukan join.
- Index pada parent\_id, profile\_id, region\_id, dan animal\_id.
- Satu wilayah dimuat dalam satu permintaan tanpa pola N+1, hanya kolom yang dipakai.
- Progres dikirim di akhir misi, bukan setiap interaksi.

## 12. Keamanan dan privasi anak

- Tanpa nama lengkap, tanggal lahir, foto, lokasi, atau pelacak iklan.
- Persetujuan orang tua diminta saat mendaftar. Kesesuaian dengan UU Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi perlu diperiksa sebelum rilis.
- Pengaturan orang tua dilindungi verifikasi ulang.
- Orang tua dapat menghapus profil anak beserta seluruh datanya.
- Kunci layanan hanya disimpan di server.

## 13. Kebutuhan non-fungsional

Angka berikut **usulan** dan diuji pada HP Android kelas menengah ke bawah.

| Aspek | Target |
| --- | --- |
| Kecepatan gambar | Minimal 30 fps |
| Unduhan awal satu wilayah | Di bawah 8 MB |
| Model per hewan | Di bawah 10.000 segitiga |
| Tombol sentuh | Besar dan berjarak, tanpa gestur rumit |
| Aksesibilitas | Petunjuk tidak hanya mengandalkan warna atau suara |

Aset dimuat per wilayah. Bila aset gagal dimuat, tersedia tombol coba lagi.

## 14. Standar pengembangan

- Baca atau buat SYSTEM\_MAP.md sebelum memindai proyek.
- Telusuri per fungsi mengikuti alur Next.js App Router.
- Setiap berkas baru atau diubah memiliki header dokumentasi: Purpose, Caller, Dependencies, Main Exports, Side Effects.
- Di luar header tersebut, kode bebas komentar.
- Modul mengikuti Single Responsibility, dengan perubahan kecil dan tepat sasaran.
- Perubahan di luar cakupan permintaan memerlukan izin.

## 15. Tahapan pengerjaan

| Tahap | Hasil | Syarat lanjut |
| --- | --- | --- |
| 0. Uji aset | Satu hewan dari AI sampai tampil di HP | Anatomi, animasi, dan performa lolos |
| 1. Fondasi | Skema, RLS, akun, tamu, profil anak | Akses antar akun terbukti tertutup |
| 2. Inti permainan | Cari, amati, misi, koleksi dengan satu hewan | Dapat ditamatkan di HP |
| 3. Terumbu karang | 5 lalu 10 hewan, variasi misi, penyesuaian | Uji bersama anak |
| 4. Orang tua | Ringkasan, waktu bermain, hapus data | Semua pengaturan berfungsi |
| 5. Rilis | Tampil di halaman Lab | Pemeriksaan fakta, lisensi, dan privasi selesai |
| 6. Perluasan | Wilayah 2 sampai 10 | Tiap wilayah lolos pemeriksaan yang sama |

Tahap 0 dikerjakan paling awal karena kualitas aset AI adalah risiko terbesar.

## 16. Kriteria keberhasilan

- Anak dapat menamatkan misi pertama tanpa bantuan orang dewasa.
- Diuji pada minimal 3 anak dengan umur berbeda, didampingi orang tua **(usulan)**.
- Setelah bermain, anak dapat menyebutkan minimal satu fakta tentang hewan yang ditemui.
- Semua hewan yang tayang lolos pemeriksaan fakta, anatomi, dan lisensi.

## 17. Risiko

| Risiko | Penanganan |
| --- | --- |
| Model AI tidak akurat atau sulit dianimasikan | Uji di tahap 0, siapkan aset berlisensi sebagai cadangan |
| Cakupan terlalu besar bagi satu developer | Rilis per wilayah |
| Aset berat di HP murah | Batas ukuran dan pemuatan per wilayah |
| Kuota Storage dan bandwidth Supabase terlampaui | Kompresi, cache, dan pantau pemakaian |
| Lisensi aset tidak jelas | Tidak ditayangkan tanpa catatan lisensi |

## 18. Keputusan yang masih terbuka

1. Nama final produk.
2. Alat AI untuk model 3D dan audio, beserta ketentuan lisensinya.
3. Sumber suara hewan.
4. Tempat hosting.
5. Batas umur tiap tingkat dan jeda pengingat.
