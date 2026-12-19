# PRODUCT REQUIREMENTS DOCUMENT (PRD)

## Platform Web Afsahuna Institute (`afsahunainstitute`) — Rilis MVP

* **Versi Dokumen:** 1.2 (Final MVP Baseline — Modular Docs)
* **Tanggal:** 4 Desember 2026
* **Penyusun:** Project Manager & Software Architect
* **Dokumen Pendamping:**
  * `project-charter-afsahunainstitute.md` (Project Charter v1.1)
  * `mvp-backlog-tickets-afsahunainstitute.md` (Sprint Backlog, Acceptance Criteria & DoD)
  * `database-schema-afsahunainstitute.md` (Database Schema, ERD & Drizzle ORM)
  * `design-plan-afsahunainstitute.md` (UI/UX Design System, Palet Hijau Tua & Putih, & Mockup Layout)
* **Tech Stack Resmi:** Full-Stack Next.js (App Router, TypeScript), Tailwind CSS, PostgreSQL + Drizzle ORM (Supabase), Auth.js / Supabase Auth, Object Storage + CDN.

---

## 1. Ringkasan Eksekutif & Tujuan Produk

### 1.1 Latar Belakang
**Afsahuna Institute** (`afsahunainstitute`) adalah lembaga pusat studi naskah dan bahasa yang berfokus pada pendalaman ilmu-ilmu keislaman melalui pendekatan kebahasaan, riset akademik, dan layanan pendampingan ilmiah. Platform web ini berfungsi sebagai portal publikasi keilmuan sekaligus etalase program pelatihan dan layanan akademik bagi masyarakat umum serta mahasiswa.

### 1.2 Konsep Desain & Identitas Visual
* **Tata Letak Hybrid:** Menggabungkan kenyamanan baca portal editorial (gaya *Mojok* & referensi portal literasi klasik) dengan katalog program berfilter yang terstruktur (gaya *Tempo Institute*).
* **Palet Warna Resmi:** Dominasi **Hijau Tua (`#14532D`) & Putih (`#FFFFFF`)** dengan latar pemisah abu-hijau lembut (`#F4F7F5`), aksen hijau zamrud (`#00A650`), teks gelap nyaman baca (`#111827`), serta warna aksen peringatan/offline (`#DC2626` dan `#D97706`). Detail lengkap mengacu pada `design-plan-afsahunainstitute.md`.

### 1.3 Sasaran Keberhasilan MVP
1. Menyajikan publikasi **Esai** dan **Artikel** (berita keilmuan & kajian naskah berlampiran PDF) yang cepat dimuat dan ramah SEO.
2. Menyediakan katalog **Katalog Kelas**, **Kelas Intensif** (dengan filter mode **Online** & **Offline**), serta layanan **Proofreading** yang terhubung langsung ke pencatatan *lead* internal dan WhatsApp admin.
3. Memberikan dashboard CMS bagi **Developer**, **Super Admin**, dan **Redaktur/Editor** untuk mengelola konten, jadwal program, *lead* masuk, dan slot banner iklan secara mandiri.

---

## 2. Peran Pengguna & Hak Akses (RBAC)

| Peran (`user_role`) | Tanggung Jawab Utama | Batasan Akses |
| :--- | :--- | :--- |
| **Developer (`developer`)** | Pemeliharaan infrastruktur, konfigurasi teknis, migrasi database, keamanan, dan *deployment*. | Akses penuh ke seluruh sistem dan pengaturan teknis. |
| **Super Admin (`super_admin`)** | Pengelolaan penuh operasional website: manajemen akun redaksi, pengaturan halaman statis, slot iklan, dan publikasi. | Tidak dapat mengubah konfigurasi variabel lingkungan/infrastruktur kode. |
| **Redaktur / Editor (`redaktur`)** | Membuat, menyunting, meninjau naskah kontributor eksternal (via email), dan mempublikasikan *Esai*, *Artikel*, serta *Program Kelas*. | Tidak dapat mengelola akun pengguna lain, menghapus *Super Admin*, atau mengubah pengaturan global situs. |
| **Pengunjung Publik** | Membaca *Esai* & *Artikel*, mencari/menyaring konten, mengunduh PDF kajian, menjelajah katalog kelas (Online/Offline), dan mendaftar/konsultasi. | Tidak memiliki akses login; interaksi pendaftaran dilakukan melalui formulir publik & WhatsApp. |

---

## 3. Arsitektur Informasi & Spesifikasi Fitur Publik

### 3.1 Header Global & Navigasi Utama
1. **Top Utility Bar (`#14532D`):**
   * Menampilkan tanggal berjalan, waktu WIB, tautan media sosial resmi, tombol cepat **Kirim Tulisan** (mengarah ke panduan pengiriman naskah di `/bantuan#kirim-tulisan`), dan ikon pencarian global.
   * Mendukung bilah pengumuman opsional (*Top Announcement Bar*) yang dapat diaktifkan Super Admin dari CMS.
2. **Main Navbar (`#FFFFFF`, Sticky):**
   * **Beranda** (`/`)
   * **Katalog Kelas** (`/katalog-kelas`)
     * *Bahasa Arab* (`/katalog-kelas?kategori=bahasa-arab`)
     * *Islamic Studies* (`/katalog-kelas?kategori=islamic-studies`)
       * *Al-Qur'an* (`/katalog-kelas?kategori=al-quran`)
       * *Kajian Turats* (`/katalog-kelas?kategori=kajian-turats`)
     * *Pendampingan Tugas Akhir (Skripsi dan Tesis)* (`/katalog-kelas?kategori=pendampingan-tugas-akhir`)
     * *Pendampingan Riset Artikel* (`/katalog-kelas?kategori=pendampingan-riset-artikel`)
   * **Kelas Intensif** (`/kelas-intensif`)
     * *Kelas Penelitian Kuantitatif* (`/kelas-intensif?kategori=penelitian-kuantitatif`)
     * *Kelas Penelitian Kualitatif* (`/kelas-intensif?kategori=penelitian-kualitatif`)
     * *Kelas Privat* (`/kelas-intensif?kategori=kelas-privat`)
     * *Kelas Kelompok* (`/kelas-intensif?kategori=kelas-kelompok`)
   * **Proofreading** (`/proofreading`)
   * **Esai** (`/esai`)
   * **Artikel** (`/artikel`)
   * **Tentang** (`/tentang`)
   * **Kontak** (`/kontak`)
   * **Bantuan** (`/bantuan`)
3. **Floating WhatsApp Button:** Tombol konsultasi cepat di pojok kanan bawah layar menggunakan nomor resmi dari pengaturan situs.

### 3.2 Halaman Beranda (`/`)
* **Ticker Info Terkini:** Menampilkan pengumuman singkat atau judul tulisan/jadwal terbaru dengan label aksen `#DC2626`.
* **Hero Featured Slider (8 Kolom) & Sidebar Populer (4 Kolom):**
  * Slider menampilkan maksimal 5 tulisan berstatus `published` dengan flag `is_headline = true`.
  * Sidebar menampilkan daftar **Kajian & Artikel Populer / Pilihan Redaksi** (`is_editors_pick = true`) serta kartu ajakan **Kirim Naskah / Konsultasi**.
* **Grid Pilar Program & Layanan Utama:** 4 kartu ringkas berlatar `#F4F7F5` untuk navigasi cepat menuju *Katalog Kelas*, *Kelas Intensif*, *Proofreading*, dan *Publikasi Esai & Kajian*.
* **Sorotan Katalog Kelas & Kelas Intensif:** Menampilkan maksimal 3–6 program unggulan (`is_featured = true`) lengkap dengan lencana **Online** (`#00A650`) atau **Offline** (`#D97706`), badge promo, dan harga.
* **Slot Banner Iklan Tengah (`home_middle`):** Menampilkan banner horizontal jika ada jadwal iklan aktif; otomatis kolaps jika tidak ada.
* **Esai & Artikel Terbaru:** Grid kartu tulisan terbaru dengan badge kategori, ringkasan, nama penulis, dan tanggal terbit.

### 3.3 Modul Publikasi: Esai (`/esai`) & Artikel (`/artikel`)
* **Halaman Indeks (`/esai` & `/artikel`):**
  * Menyaring konten berdasarkan `type` (`esai` vs `artikel`) dan `status = 'published'`.
  * Dilengkapi bilah **Pencarian Kata Kunci** (judul & ringkasan) serta **Filter** berdasarkan *Kategori*, *Tag*, dan *Penulis/Pemateri*, serta paginasi berbasis URL query params (`?q=...&kategori=...&tag=...&penulis=...&page=1`).
* **Halaman Baca Detail (`/esai/[slug]` & `/artikel/[slug]`):**
  * Menampilkan judul, kategori, nama penulis (atau `guest_author_name` + afiliasi untuk kontributor eksternal), tanggal terbit, estimasi waktu baca, dan gambar sampul.
  * **Atribut Kondisional Berita Aktual:** Jika `event_date` atau `event_location` diisi, tampilkan bar metadata peristiwa/lokasi di atas gambar sampul.
  * **Atribut Kondisional Kajian Naskah:** Jika `abstract` diisi, tampilkan kotak **Abstrak** sebelum isi utama; jika `references_text` diisi, tampilkan blok **Daftar Pustaka / Referensi** di bawah isi utama; jika `pdf_url` tersedia, tampilkan tombol **Unduh PDF Kajian Lengkap**.
  * **Tipografi Teks Arab:** Mendukung rendering paragraf/kutipan teks Arab (`dir="rtl"`) dengan font khusus agar harakat terbaca jelas.
  * **Sidebar & Berbagi:** Menampilkan tulisan populer, slot iklan terkendali (`article_sidebar` & `article_bottom`), rekomendasi 1 program kelas relevan, serta tombol bagikan ke WhatsApp, X, Facebook, dan salin tautan.

### 3.4 Modul Katalog Kelas (`/katalog-kelas`) & Kelas Intensif (`/kelas-intensif`)
* **Tata Letak Dua Kolom:**
  * **Sidebar Filter (Kiri / Drawer di Mobile):** Filter berdasarkan *Kategori/Sub-kategori* dan *Metode Pelatihan* (**Online**, **Offline**, **Hybrid**).
  * **Grid Kartu Program (Kanan):** Menampilkan poster 16:9, lencana mode pelaksanaan (**Online** `#00A650` / **Offline** `#D97706`), label promo (`badge_label`), judul program, pengajar, kota lokasi (khusus *Offline*), harga normal & harga diskon coret, serta tombol ke halaman detail.
* **Halaman Detail Program (`/program/[slug]`):**
  * Menampilkan poster, mode pelatihan, lokasi fisik (wajib tampil jika *Offline*/*Hybrid*), jadwal, rincian silabus/materi, profil pengajar, biaya, serta status pendaftaran (`open`, `limited`, `closed`).
  * **Formulir Pendaftaran / Konsultasi:** Jika status tidak `closed`, pengguna mengisi Nama Lengkap, Nomor WhatsApp, Email (opsional), Pilihan Mode (jika *Hybrid*), dan Catatan. Pengiriman menyimpan data ke entitas `inquiries` dan otomatis membuka tautan WhatsApp admin dengan template pesan terformat.

### 3.5 Modul Layanan Proofreading (`/proofreading`)
* Konten halaman dikelola melalui `site_settings` (`key = 'proofreading_page'`), berisi cakupan layanan penyuntingan naskah ilmiah/bahasa, jenis dokumen (Skripsi, Tesis, Artikel Jurnal, Naskah Buku), estimasi waktu pengerjaan, dan panduan tarif.
* Dilengkapi formulir pengajuan layanan (Nama, Nomor WhatsApp, Email, Jenis Dokumen, Estimasi Halaman/Kata, Catatan) yang tersimpan ke `inquiries` (`inquiry_type = 'proofreading'`) dan diteruskan ke WhatsApp admin.

### 3.6 Halaman Informasi & Pendukung (`/tentang`, `/kontak`, `/bantuan`)
* **Tentang (`/tentang`):** Profil lembaga, visi-misi studi naskah & bahasa, serta susunan tim/dewan keilmuan.
* **Kontak (`/kontak`):** Alamat sekretariat, nomor WhatsApp resmi, email redaksi/admin, jam operasional, dan tautan media sosial.
* **Bantuan (`/bantuan`):** Daftar pertanyaan umum (FAQ) seputar kelas Online/Offline dan Proofreading, serta panduan terstruktur **Kirim Tulisan** (ketentuan panjang naskah, format dokumen, dan tombol `mailto:` ke email redaksi untuk kontributor eksternal).

---

## 4. Spesifikasi CMS / Dashboard Admin (`/admin`)

1. **Dashboard Ringkasan (`/admin`):** Statistik jumlah publikasi (Draft, Review, Published), jumlah program aktif, dan jumlah *lead* baru yang belum dihubungi.
2. **Manajemen Publikasi (`/admin/publikasi`):** CRUD *Esai* dan *Artikel*, pengaturan status (`draft`, `review`, `published`), penandaan `is_headline` dan `is_editors_pick`, input metadata berita/kajian, serta unggah file PDF ke Object Storage.
3. **Manajemen Program & Proofreading (`/admin/program`):** CRUD *Katalog Kelas* dan *Kelas Intensif* dengan validasi wajib isi lokasi jika memilih mode *Offline*/*Hybrid*, serta editor konfigurasi halaman *Proofreading*.
4. **Manajemen Taksonomi (`/admin/kategori-tag`):** Pengelolaan kategori bertingkat hingga 3 level dan tag publikasi.
5. **Manajemen Pendaftar / Leads (`/admin/pendaftar`):** Tabel data `inquiries` dengan filter status (`baru`, `dihubungi`, `terkonfirmasi`, `batal`), tombol pintas chat WhatsApp pendaftar, dan ekspor CSV.
6. **Manajemen Slot Iklan (`/admin/iklan`):** CRUD banner iklan (`home_middle`, `article_sidebar`, `article_bottom`) lengkap dengan jadwal tayang (`start_date` – `end_date`) dan saklar aktif/nonaktif.
7. **Pengaturan Situs & Pengguna (`/admin/pengaturan` & `/admin/pengguna`):** Khusus `super_admin` dan `developer` untuk mengelola akun redaksi, nomor WhatsApp utama, *Announcement Bar*, dan konten halaman statis.

---

## 5. Kebutuhan Non-Fungsional & Arsitektur Teknis

### 5.1 Arsitektur Rendering & Caching (Next.js App Router)
* **Server-First Rendering:** Seluruh halaman publik dirender sebagai *React Server Components* (RSC) agar HTML lengkap langsung tersedia bagi perayap mesin pencari dan pembaca seluler.
* **Incremental Static Regeneration (ISR) & On-Demand Revalidation:** Halaman publik di-cache dengan revalidasi berbasis tag (`revalidateTag`); setiap perubahan data di Server Actions CMS otomatis memicu pembaruan cache halaman terkait.

### 5.2 Model Data & Penyimpanan
* **Skema Database:** Seluruh definisi tabel, tipe enum, relasi, indeks pencarian, dan kode skema Drizzle ORM mengacu penuh pada dokumen terpisah **`database-schema-afsahunainstitute.md`**.
* **Penyimpanan Media & PDF:** Gambar sampul artikel dan poster kelas diunggah ke Object Storage (Supabase Storage) dan disajikan melalui komponen `next/image` (format WebP). File PDF kajian disimpan di bucket Object Storage dan diunduh langsung melalui tautan CDN tanpa membebani memori server Next.js.

### 5.3 Keamanan & SEO Teknis
* **Otorisasi Berlapis:** Proteksi rute `/admin/*` melalui Next.js Middleware serta validasi ulang sesi dan peran pengguna (`developer`, `super_admin`, `redaktur`) di dalam setiap *Server Action* mutasi data.
* **Sanitasi Konten:** Seluruh input *Rich Text* artikel/esai disanitasi sebelum disimpan dan dirender untuk mencegah serangan XSS.
* **SEO Otomatis:** Implementasi `generateMetadata` dinamis (Title, Meta Description, Canonical URL, Open Graph) pada setiap halaman publik, ditambah pembangkitan otomatis `/sitemap.xml` dan `/robots.txt`.

---

## 6. Rencana Eksekusi Sprint

Seluruh kebutuhan pada PRD ini telah dipecah menjadi 13 tiket terukur (`AFSA-101` hingga `AFSA-502`) dalam 2 Sprint pada dokumen **`mvp-backlog-tickets-afsahunainstitute.md`**.