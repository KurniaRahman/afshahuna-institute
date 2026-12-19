# UI/UX DESIGN PLAN & MOCKUP LAYOUT SPECIFICATION

## Platform Web Afsahuna Institute (`afsahunainstitute`)

* **Versi Dokumen:** 1.0 (MVP Design System & Layout Blueprint)

* **Referensi Visual:** Portal Editorial Klasik-Kredibel (Hero 2-Kolom + Ticker Bar + Grid Kategori/Program) dipadukan dengan Katalog Berfilter (Online/Offline)

* **Target Implementasi:** Tailwind CSS + Next.js App Router

## 1. Palet Warna & Token Desain (Design Tokens)

Seluruh antarmuka menggunakan kombinasi **Hijau Tua & Putih** yang membangun kesan akademik, klasik, dan kredibel:

| Token Peran | Nama / Kode Hex | Penggunaan Utama | 
| ----- | ----- | ----- | 
| **Primary Dark** | `#14532D` *(Forest Green)* | Top utility bar, header widget sidebar (*Artikel Populer* / *Pilihan Redaksi*), tombol utama (*Primary CTA*), badge kategori utama, dan footer. | 
| **Primary Accent** | `#00A650` *(Emerald Green)* | Indikator slide aktif, hover link/menu, badge status **Online**, ikon aksen, dan garis aksen judul seksi. | 
| **Background Primary** | `#FFFFFF` *(Pure White)* | Latar utama halaman, header navigasi utama, latar kartu konten, dan kolom baca artikel/esai. | 
| **Background Surface** | `#F4F7F5` *(Soft Sage Tint)* | Latar pemisah antar blok/kartu berita, bilah *Breaking News / Info Terkini*, kartu sorotan kategori/program, dan *sidebar filter*. | 
| **Text Primary** | `#111827` *(Charcoal Ink)* | Judul utama, isi paragraf esai/artikel, nama kelas, dan label navigasi aktif (kontras tinggi namun nyaman dibaca lama). | 
| **Text Secondary** | `#4B5563` *(Muted Slate)* | Ringkasan artikel (*excerpt*), metadata tanggal, estimasi waktu baca, nama penulis, dan sub-judul. | 
| **Border / Divider** | `#E5E7EB` & `#D1FAE5` | Garis pemisah antar item populer, bingkai kartu halus, dan batas input pencarian. | 
| **Alert / Breaking** | `#DC2626` *(Crimson Red)* | Badge *Breaking News / Pengumuman Penting*, lencana *Kuota Terbatas*, dan harga diskon/coret. | 
| **Highlight / Offline** | `#D97706` *(Warm Amber)* | Badge kelas **Offline**, label *Best Seller / Pilihan Utama*, dan indikator penting non-darurat. | 

## 2. Tipografi & Keterbacaan Naskah

1. **Font Judul (Headings & Brand):** `Plus Jakarta Sans` atau `Merriweather` (SemiBold/Bold, `line-height: 1.25`) — memberikan karakter intelektual dan editorial yang kuat pada judul kajian maupun nama program kelas.

2. **Font Teks Isi & UI (Body & Navigation):** `Inter` atau `Plus Jakarta Sans` (Regular/Medium, ukuran dasar `16px`–`17px` pada halaman baca dengan `line-height: 1.75`) — menjaga kenyamanan mata saat membaca esai atau kajian naskah panjang.

3. **Font Teks Arab & Transliterasi:** `Amiri` atau `Scheherazade New` dengan dukungan atribut `dir="rtl"` dan ukuran font sedikit lebih besar (`1.25em`) agar harakat dan teks turats terbaca jernih.

## 3. Wireframe / Mockup Layout Halaman Beranda (`/`)

Tata letak beranda mengadaptasi struktur visual referensi menjadi hierarki informasi **Afsahuna Institute**:

```
+---------------------------------------------------------------------------------------------------+
| [TOP UTILITY BAR - Bg: #14532D | Text: #FFFFFF]                                                 |
| 📅 Jumat, 4 Desember 2026 | 🕒 02:45 WIB   [Info: Pendaftaran Kelas Bahasa Arab Dibuka]  [YT][IG] |
+---------------------------------------------------------------------------------------------------+
| [MAIN HEADER - Bg: #FFFFFF | Sticky | Border-bottom: #E5E7EB]                                     |
| [LOGO AFSAHUNA]   [🏠 Beranda (#14532D)]  Katalog Kelas ▾  Kelas Intensif ▾  Proofreading         |
|                   Esai   Artikel   Tentang   Kontak   Bantuan   | [✍ Kirim Tulisan] [🔍 Cari]   |
+---------------------------------------------------------------------------------------------------+
| [TICKER BAR - Bg: #F4F7F5 | Border: #E5E7EB | Rounded-lg]                                         |
| [⚡ Info Terkini (#DC2626)] | Pendaftaran Pendampingan Tugas Akhir & Kajian Turats Batch Baru  < > |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|  +-----------------------------------------------------------+  +-------------------------------+ |
|  | [HERO FEATURED SLIDER - 8 Kolom | Rounded-xl]             |  | [SIDEBAR KANAN - 4 Kolom]     | |
|  |                                                           |  | +---------------------------+ | |
|  |  [Badge: 📖 Kajian Naskah (#00A650)]                      |  | | 🔥 Kajian & Artikel Populer | |
|  |                                                           |  | |    (Header Bg: #14532D)   | |
|  |  Menelisik Metodologi Filologi dalam Kajian               |  | +---------------------------+ | |
|  |  Manuskrip Klasik Nusantara dan Timur Tengah              |  | | [1] [Thumb] Judul Kajian 1  | |
|  |                                                           |  | |     ⏱ 8 Menit • 👁 12.5K   | |
|  |  Pendekatan kebahasaan menjadi kunci utama memahami...    |  | | [2] [Thumb] Judul Esai 2    | |
|  |                                                           |  | |     ⏱ 6 Menit • 👁 9.2K    | |
|  |  📅 4 Des 2026  •  ⏱ 10 Menit Baca          (● ○ ○ ○) [>] |  | | [3] [Thumb] Judul Berita 3  | |
|  +-----------------------------------------------------------+  | |     ⏱ 4 Menit • 👁 7.8K    | |
|                                                                 | | [4] [Thumb] Judul Kajian 4  | |
|  [| Pilar Program & Layanan Utama]             Lihat Semua ->   | +---------------------------+ |
|  +--------------+ +--------------+ +--------------+ +---------+ |                               |
|  | [Bg:#F4F7F5] | | [Bg:#F4F7F5] | | [Bg:#F4F7F5] | | [Bg:..] | | +---------------------------+ |
|  | 📖 Katalog   | | 🎓 Kelas     | | ✍ Proof-     | | 📰 Esai | | | 📩 Kirim Naskah / Konsul  | |
|  |    Kelas     | |    Intensif  | |    reading   | | & Kajian| | |    (Card Bg: #14532D)     | |
|  | Bahasa Arab  | | Kuantitatif, | | Penyuntingan | | Publikasi| | | Kirim tulisan kajianmu    | |
|  | & Turats     | | Kualitatif   | | Naskah Ilmiah| | & Berita| | | atau konsultasi kelas.    | |
|  | Jelajahi ->  | | Jelajahi ->  | | Ajukan ->    | | Baca -> | | | [Kirim Tulisan / WA CTA]  | |
|  +--------------+ +--------------+ +--------------+ +---------+ | +---------------------------+ |
+---------------------------------------------------------------------------------------------------+
|  [| Sorotan Katalog Kelas & Kelas Intensif (Online / Offline)]                 Lihat Katalog -> |
|  +-----------------------------+  +-----------------------------+  +----------------------------+ |
|  | [Poster Kelas]              |  | [Poster Kelas]              |  | [Poster Kelas]             | |
|  | [Online (#00A650)] [Promo]  |  | [Offline (#D97706)]         |  | [Online & Offline]         | |
|  | Bahasa Arab Dasar Turats    |  | Pendampingan Skripsi/Tesis  |  | Kelas Penelitian Kualitatif| |
|  | Rp 150.000 (coret 300rb)    |  | Yogyakarta • Kuota Terbatas |  | Jadwal: Akhir Pekan        | |
|  +-----------------------------+  +-----------------------------+  +----------------------------+ |
+---------------------------------------------------------------------------------------------------+
|  [SLOT BANNER IKLAN TERUKUR - Horizontal 728x90 / 1200x150 - Otomatis hilang jika nonaktif]       |
+---------------------------------------------------------------------------------------------------+
|  [| Esai & Artikel Terbaru]                                                  Lihat Semua Arsip -> |
|  (Grid 3 Kolom Kartu Putih di atas Latar #F4F7F5 dengan Badge Kategori, Ringkasan, & Penulis)     |
+---------------------------------------------------------------------------------------------------+

```

### Catatan Penyesuaian Navigasi 9 Menu pada Header

Agar 9 item menu utama tetap muat rapi pada layar laptop standar ($1280\text{px}$) tanpa terpotong:

* **Baris 1 (Top Utility Bar `#14532D`):** Tanggal hari ini, jam WIB, ikon media sosial, serta tombol cepat **Kirim Tulisan** dan ikon pencarian.

* **Baris 2 (Main Navbar `#FFFFFF`):** Logo **Afsahuna Institute** di kiri, diikuti 9 menu utama dengan jarak antar-menu yang proporsional (`gap-4` / `text-sm font-medium`), di mana menu aktif menggunakan kapsul hijau tua (`bg-[#14532D] text-white rounded-lg px-3 py-1.5`) seperti tombol *Beranda* pada referensi gambar.

* Sub-menu bertingkat pada **Katalog Kelas** (*Islamic Studies* -> *Al-Qur'an* & *Kajian Turats*) menggunakan *flyout dropdown* bersih berlatar putih dengan aksen garis kiri `#00A650` saat di-hover.

## 4. Mockup Layout Halaman Katalog Kelas & Kelas Intensif

Untuk halaman `/katalog-kelas` dan `/kelas-intensif`, sistem menggabungkan **palet Hijau Tua & Putih** dengan **struktur filter dua kolom**:

```
+---------------------------------------------------------------------------------------------------+
| [BREADCRUMB & HEADER SEKSI - Bg: #F4F7F5]                                                         |
| Beranda / Katalog Kelas / Islamic Studies                                                         |
| Katalog Kelas Afsahuna Institute                                                                  |
| Temukan program pembelajaran bahasa, kajian turats, dan pendampingan riset (Online & Offline).    |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|  +----------------------------+  +--------------------------------------------------------------+ |
|  | [SIDEBAR FILTER - 3 Kolom] |  | [AREA KATALOG PROGRAM - 9 Kolom]                             | |
|  |                            |  | Menampilkan 6 program • Urutkan: [Terbaru ▾]                 | |
|  | [Header: Kategori (#14532D)]  |                                                              | |
|  | ( ) Semua Kategori         |  |  +--------------------------+  +---------------------------+ | |
|  | (•) Bahasa Arab            |  |  | [Poster Rasio 16:9]      |  | [Poster Rasio 16:9]       | |
|  | ( ) Islamic Studies        |  |  | [Badge: Online #00A650]  |  | [Badge: Offline #D97706]  | |
|  |     └ Al-Qur'an            |  |  | [Badge: Promo #DC2626]   |  |                           | |
|  |     └ Kajian Turats        |  |  +--------------------------+  +---------------------------+ | |
|  | ( ) Pendampingan TA        |  |  | Bahasa Arab              |  | Islamic Studies • Turats  | |
|  | ( ) Pendampingan Artikel   |  |  | Nahwu Shorof Terapan     |  | Bedah Kitab Klasik        | |
|  |                            |  |  | 👨‍🏫 Ust. Ahmad, M.A.      |  | 📍 Sekretariat Yogyakarta | |
|  | [Header: Metode (#14532D)] |  |  | Rp 150.000  [Rp 250.000] |  | Rp 200.000                | |
|  | [ ] Online                 |  |  | [Lihat Detail & Daftar]  |  | [Lihat Detail & Daftar]   | |
|  | [ ] Offline                |  |  +--------------------------+  +---------------------------+ | |
|  |                            |  |                                                              | |
|  | [Reset Filter]             |  |  (Paginasi Halaman: 1, 2, 3 ->)                              | |
|  +----------------------------+  +--------------------------------------------------------------+ |
+---------------------------------------------------------------------------------------------------+

```

## 5. Mockup Layout Halaman Baca Esai & Artikel (`/esai/[slug]`, `/artikel/[slug]`)

```
+---------------------------------------------------------------------------------------------------+
| [AREA BACA UTAMA - 8 Kolom | Bg: #FFFFFF]                     | [SIDEBAR ARTIKEL - 4 Kolom]       |
|                                                               |                                   |
| [Badge Kategori: Kajian Turats (#14532D)]                     | +-------------------------------+ |
| Judul Panjang Kajian Naskah atau Esai Keilmuan                | | 🔥 Tulisan Populer            | |
| Oleh: Nama Penulis / Pemateri  •  4 Des 2026  •  8 Menit Baca | |    (Header Bg: #14532D)       | |
| [Info Berita (jika ada): 📍 Yogyakarta | 📅 2 Des 2026]       | | Daftar 4 artikel populer...   | |
|                                                               | +-------------------------------+ |
| [Gambar Sampul Utama 16:9 - Rounded-xl]                       |                                   |
|                                                               | +-------------------------------+ |
| +-----------------------------------------------------------+ | | [SLOT IKLAN SIDEBAR 300x250]  | |
| | ABSTRAK (Bg: #F4F7F5 | Border-left: 4px solid #14532D)    | | | (Hanya tampil jika aktif)     | |
| | Ringkasan akademik kajian naskah ditampilkan di sini...   | | +-------------------------------+ |
| +-----------------------------------------------------------+ |                                   |
|                                                               | +-------------------------------+ |
| [Tombol Aksi Dokumen (jika PDF tersedia):]                    | | 🎓 Rekomendasi Kelas Terkait  | |
| [📥 Unduh PDF Kajian Lengkap (Bg: #14532D | Text: #FFFFFF)]   | | Kartu 1 program kelas relevan | |
|                                                               | | dengan tombol daftar cepat.   | |
| Isi paragraf tulisan dengan tipografi nyaman (#111827),       | +-------------------------------+ |
| mendukung blok kutipan teks Arab (dir="rtl") dan sub-bab.     |                                   |
|                                                               |                                   |
| +-----------------------------------------------------------+ |                                   |
| | DAFTAR PUSTAKA / REFERENSI (Bg: #F4F7F5)                  | |                                   |
| | 1. Referensi kitab / jurnal ilmiah...                     | |                                   |
| +-----------------------------------------------------------+ |                                   |
|                                                               |                                   |
| Bagikan: [WhatsApp] [X] [Facebook] [Salin Tautan]             |                                   |
+---------------------------------------------------------------------------------------------------+

```

## 6. Panduan Komponen & Aturan Konsistensi UI

1. **Pembeda Visual Mode Pelatihan:**

   * **Online:** Lencana warna `#00A650` (Emerald Green) dengan ikon kamera/globe.

   * **Offline:** Lencana warna `#D97706` (Warm Amber) dengan ikon pin lokasi; wajib menampilkan nama kota/lokasi pada kartu maupun halaman detail.

2. **Kontrol Slot Iklan:**

   * Slot iklan hanya ditempatkan pada **Beranda** (di antara blok program dan arsip tulisan) serta **Sidebar/Bawah Halaman Baca Esai & Artikel**.

   * Halaman **Katalog Kelas**, **Kelas Intensif**, **Detail Program**, dan **Proofreading** bebas dari iklan eksternal agar fokus pengguna tertuju pada pendaftaran layanan.

3. **Aksesibilitas & Kontras:**

   * Teks putih `#FFFFFF` di atas tombol/header `#14532D` memiliki rasio kontras $> 8.5:1$ (lolos standar WCAG AAA).

   * Teks utama `#111827` di atas latar `#FFFFFF` dan `#F4F7F5` memiliki rasio kontras $> 14:1$ untuk kenyamanan membaca jangka panjang.