# SPESIFIKASI & ALUR KERJA CMS (CONTENT MANAGEMENT SYSTEM)

## Platform Web Afsahuna Institute (`afsahunainstitute`)

* **Versi Dokumen:** 1.0 (MVP CMS Specification)
* **Tanggal:** 4 Desember 2026
* **Penyusun:** Project Manager & Software Architect
* **Dokumen Referensi:**
  * `prd-afsahunainstitute.md` (PRD v1.2)
  * `database-schema-afsahunainstitute.md` (Database Schema & Drizzle ORM)
  * `rules.md` (System Rules & Tech Stack v1.0)

---

## 1. Filosofi & Arsitektur CMS

CMS **Afsahuna Institute** dibangun sebagai **Custom Server-First Admin Panel** terintegrasi di dalam **Next.js App Router** (`/admin/*`). Pendekatan ini dipilih agar seluruh mutasi data langsung terhubung ke skema **PostgreSQL + Drizzle ORM** tanpa lapisan sinkronisasi ganda, ringan dijalankan, bebas dari kerentanan plugin eksternal, dan langsung menerapkan aturan bisnis spesifik lembaga (seperti pembeda Esai vs Artikel/Kajian, validasi lokasi kelas **Offline**, serta zona bebas iklan).

### 1.1 Struktur Rute Dashboard Admin (`/admin`)

| Rute URL | Modul CMS | Deskripsi Fungsi | Akses Peran |
| :--- | :--- | :--- | :--- |
| `/admin/login` | Autentikasi | Halaman masuk redaksi & admin dengan validasi sesi terenkripsi. | Publik (Non-Auth) |
| `/admin` | Dashboard Ringkasan | Statistik tulisan (*Draft*, *Review*, *Published*), program aktif, dan *lead* baru. | Semua Peran Internal |
| `/admin/publikasi` | Manajemen Esai & Artikel | Daftar tulisan, filter tipe (`esai` / `artikel`) & status, serta akses editor naskah. | `developer`, `super_admin`, `redaktur` |
| `/admin/publikasi/baru` & `[id]` | Editor Naskah | Form penulisan/penyuntingan *Esai*, *Berita Keilmuan*, dan *Kajian Naskah* (+ unggah PDF). | `developer`, `super_admin`, `redaktur` |
| `/admin/program` | Katalog & Kelas Intensif | Manajemen program *Katalog Kelas* & *Kelas Intensif* (mode **Online / Offline / Hybrid**). | `developer`, `super_admin`, `redaktur` |
| `/admin/proofreading` | Layanan Proofreading | Pengaturan deskripsi layanan, cakupan dokumen, estimasi pengerjaan, dan tarif. | `developer`, `super_admin`, `redaktur` |
| `/admin/kategori-tag` | Taksonomi | Pengelolaan kategori bertingkat hingga 3 level dan tag topik publikasi. | `developer`, `super_admin`, `redaktur` |
| `/admin/pendaftar` | Leads / Inquiries | Pemantauan pendaftar kelas & pengajuan *Proofreading*, pintasan WhatsApp, dan ekspor CSV. | `developer`, `super_admin`, `redaktur` |
| `/admin/iklan` | Manajemen Slot Iklan | Pengaturan banner iklan (`home_middle`, `article_sidebar`, `article_bottom`) & jadwal tayang. | `developer`, `super_admin` |
| `/admin/halaman-statis` | Halaman Informasi | Penyuntingan konten halaman **Tentang**, **Kontak**, dan **Bantuan / Kirim Tulisan**. | `developer`, `super_admin` |
| `/admin/pengguna` | Manajemen Akun & RBAC | Pembuatan akun redaksi, penentuan peran, serta penonaktifan akun (`is_active = false`). | `developer`, `super_admin` |
| `/admin/pengaturan` | Pengaturan Global | Nomor WhatsApp utama admin, *Top Announcement Bar*, tautan medsos, dan metadata default. | `developer`, `super_admin` |

---

## 2. Matriks Hak Akses (RBAC Matrix)

| Kemampuan / Operasi | `redaktur` | `super_admin` | `developer` |
| :--- | :---: | :---: | :---: |
| Membuat & menyunting draf **Esai / Artikel / Kajian** | Ya | Ya | Ya |
| Menyetujui & mengubah status tulisan menjadi **`published`** | Ya | Ya | Ya |
| Menandai tulisan sebagai **Headline** / **Pilihan Redaksi** | Ya | Ya | Ya |
| Mengelola **Katalog Kelas**, **Kelas Intensif**, & **Proofreading** | Ya | Ya | Ya |
| Mengelola **Kategori & Tag** | Ya | Ya | Ya |
| Melihat & menindaklanjuti **Pendaftar / Leads** | Ya | Ya | Ya |
| Mengelola **Slot Banner Iklan** | Tidak | Ya | Ya |
| Mengedit halaman **Tentang**, **Kontak**, & **Bantuan** | Tidak | Ya | Ya |
| Mengelola akun pengguna internal & *Soft Delete* (`is_active`) | Tidak | Ya (kecuali `developer`) | Ya |
| Mengubah pengaturan global situs & konfigurasi teknis | Tidak | Pengaturan Situs | Penuh |

> **Aturan Keamanan Wajib:** Pengecekan peran dilakukan dua lapis: pada **Next.js Middleware** (proteksi rute `/admin/*`) dan di dalam setiap **Server Action** sebelum eksekusi kueri Drizzle ORM.

---

## 3. Alur Kerja Operasional per Modul

### 3.1 Alur Siklus Hidup Publikasi (Esai, Berita & Kajian Naskah)

```
[Naskah Internal] ──────┐
                        ▼
[Kontributor Email] -> [DRAFT] ──> [REVIEW] ──> [PUBLISHED] ──> [Revalidate Cache Publik]
                        ▲             │
                        └── (Revisi) ─┘
```

1. **Input Naskah (`draft`):**
   * Redaktur memilih tipe konten: **`esai`** (opini/refleksi kebahasaan & keilmuan) atau **`artikel`** (berita aktual & kajian naskah).
   * Mengisi judul, *slug* otomatis (dapat disesuaikan), kategori, tag, ringkasan (*excerpt*), isi utama (*Rich Text* dengan dukungan blok kutipan Arab `dir="rtl"`), dan sampul gambar (otomatis terkompresi).
2. **Pengisian Metadata Kondisional:**
   * **Jika Berita Aktual:** Redaktur mengisi *Tanggal Peristiwa* (`event_date`) dan *Lokasi Peristiwa* (`event_location`).
   * **Jika Kajian Naskah / Akademik:** Redaktur mengisi *Abstrak* (`abstract`), *Daftar Pustaka / Referensi* (`references_text`), serta mengunggah berkas **PDF Kajian** (`pdf_url`) ke Object Storage.
3. **Alur Khusus Kontributor Eksternal (Via Email):**
   * Penulis luar mengirimkan naskah dan biodata ke email redaksi (sesuai panduan pada halaman `/bantuan#kirim-tulisan`).
   * Redaktur membuat entri baru di CMS sebagai `draft`, memilih akun redaksi penginput pada `author_id`, lalu mengisi nama penulis asli pada `guest_author_name` dan afiliasinya pada `guest_author_affiliation`.
4. **Peninjauan & Publikasi (`review` -> `published`):**
   * Setelah naskah diperiksa ejaan, transliterasi, dan kelengkapan referensinya, Redaktur mengubah status menjadi **`published`** (dan opsional mencentang `is_headline` atau `is_editors_pick`).
   * Sistem mengisi `published_at` dan memicu `revalidateTag` agar tulisan langsung tayang di Beranda serta indeks `/esai` atau `/artikel`.

---

### 3.2 Alur Manajemen Katalog Kelas & Kelas Intensif (Online / Offline)

1. **Pemilihan Kelompok & Kategori:**
   * Admin/Redaktur menentukan kelompok program: **`katalog_kelas`** (*Bahasa Arab*, *Islamic Studies -> Al-Qur'an / Kajian Turats*, *Pendampingan Tugas Akhir*, *Pendampingan Riset Artikel*) atau **`kelas_intensif`** (*Penelitian Kuantitatif*, *Penelitian Kualitatif*, *Kelas Privat*, *Kelas Kelompok*).
2. **Penentuan Metode Pelatihan (`delivery_mode`) & Validasi Lokasi:**
   * **Online:** Menampilkan badge hijau `#00A650` (*Online*). Kolom lokasi fisik bersifat opsional.
   * **Offline:** Menampilkan badge amber `#D97706` (*Offline*). **Validasi Mutlak:** Sistem menolak penyimpanan jika kolom `offline_location` (kota/alamat tempat kelas) kosong.
   * **Hybrid:** Menampilkan badge gabungan (*Online & Offline*) dan wajib mengisi `offline_location`.
3. **Pengaturan Jadwal, Biaya & Status Pendaftaran:**
   * Mengisi nama pengajar/pembimbing, rincian silabus, jadwal pelaksanaan, harga normal, harga diskon (opsional), lencana promo (*Promo*, *Kuota Terbatas*, *Best Seller*), dan status pendaftaran (`open`, `limited`, `closed`).
   * Jika status diubah menjadi `closed`, tombol pendaftaran di halaman detail otomatis nonaktif dan menampilkan keterangan kelas telah ditutup.

---

### 3.3 Alur Penanganan Pendaftar & Pengajuan Proofreading (`inquiries`)

```
[Pengunjung Isi Form Publik]
       │
       ├──> 1. Simpan ke Tabel `inquiries` (Status: `baru`)
       └──> 2. Redirect otomatis ke `https://wa.me/<nomor_admin>?text=<pesan_terformat>`
                     │
                     ▼
[Admin/Redaktur Cek `/admin/pendaftar`] ──> Update Status: `dihubungi` -> `terkonfirmasi` / `batal`
```

* Setiap formulir yang dikirim dari halaman detail program atau halaman **Proofreading** tercatat rapi di `/admin/pendaftar` sebelum pengguna diarahkan ke WhatsApp admin.
* Hal ini mencegah hilangnya data calon peserta apabila pengguna batal mengirim pesan di aplikasi WhatsApp, sekaligus memudahkan admin memantau tingkat konversi.

---

### 3.4 Alur Pengelolaan Slot Banner Iklan (`ad_slots`)

1. **Penentuan Penempatan Terkendali:**
   * `super_admin` atau `developer` membuat banner baru dan memilih salah satu dari 3 zona yang diizinkan: **`home_middle`**, **`article_sidebar`**, atau **`article_bottom`**.
   * Sistem tidak menyediakan opsi penempatan iklan pada halaman katalog kelas maupun layanan *Proofreading* untuk menjaga fokus konversi.
2. **Penjadwalan Tayang Otomatis:**
   * Admin mengatur `start_date`, `end_date`, dan saklar `is_active`.
   * Komponen publik hanya merender banner apabila `is_active = true` dan waktu saat ini berada di antara `start_date` dan `end_date`. Di luar rentang tersebut, komponen mengembalikan `null` sehingga tata letak tetap bersih tanpa kotak kosong.

---

## 4. Spesifikasi Teknis Server Actions & Cache Revalidation

Untuk menjaga performa tinggi dan konsistensi data antara CMS dan halaman publik:

1. **Sanitasi Input Rich Text:**
   * Seluruh HTML dari editor artikel/esai wajib dibersihkan menggunakan library sanitasi server-side (seperti `isomorphic-dompurify` atau `sanitize-html`) dengan *whitelist* tag aman (`p`, `h2`, `h3`, `blockquote`, `ul`, `ol`, `li`, `strong`, `em`, `a`, `img`, serta atribut `dir="rtl"`).
2. **Pola Unggah Media & PDF (Direct-to-Storage):**
   * File gambar sampul/poster (maks. 2 MB, format JPG/PNG/WebP) dan file PDF kajian (maks. 15 MB, format `.pdf`) divalidasi tipe MIME-nya, diunggah ke **Supabase Storage**, dan hanya string URL publiknya yang disimpan ke PostgreSQL.
3. **Pembaruan Cache Otomatis (`revalidateTag`):**
   * Setiap *Server Action* mutasi di `/admin` wajib memperbarui tag cache yang relevan:
     * Mutasi `articles` -> `revalidateTag('articles')`, `revalidateTag('homepage')`
     * Mutasi `programs` -> `revalidateTag('programs')`, `revalidateTag('homepage')`
     * Mutasi `ad_slots` -> `revalidateTag('ads')`
     * Mutasi `site_settings` -> `revalidateTag('settings')`