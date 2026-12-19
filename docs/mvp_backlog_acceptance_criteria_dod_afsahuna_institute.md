# MVP SPRINT BACKLOG, ACCEPTANCE CRITERIA & DEFINITION OF DONE (DoD)

**Proyek:** Platform Web Afsahuna Institute (`afsahunainstitute`)

**Versi Dokumen:** 1.2 (Aligned with PRD v1.2, DB Schema Drizzle ORM, Design Plan Hijau Tua & Putih, Rules v1.0 & CMS Workflow v1.0)

**Target:** Rilis MVP Fase 1 (2 Sprint @ 2 Minggu)

**Dokumen Referensi:**
* `prd-afsahunainstitute.md` (PRD v1.2)
* `database-schema-afsahunainstitute.md` (Database Schema & Drizzle ORM)
* `design-plan-afsahunainstitute.md` (UI/UX Design System & Mockup Layout)
* `cms-workflow-afsahunainstitute.md` (CMS Workflow & RBAC Matrix v1.0)
* `rules.md` (System Rules & GitFlow v1.0)

---

## 1. Definition of Done (DoD) Global MVP

Setiap tiket (`AFSA-XXX`) baru dapat dipindahkan ke status **DONE** apabila seluruh kriteria berikut terpenuhi:

1. **Fungsionalitas & Acceptance Criteria Terpenuhi:** Seluruh skenario pada *Acceptance Criteria* tiket berjalan sesuai spesifikasi (termasuk kondisi data kosong/*empty state*, validasi input, dan batas karakter).
2. **Keselarasan UI/UX & Palet Warna:** Antarmuka mematuhi `design-plan-afsahunainstitute.md` (dominasi Hijau Tua `#14532D` & Putih `#FFFFFF`, latar kartu `#F4F7F5`, aksen `#00A650` & `#D97706`) dan responsif di *desktop* ($\ge 1280\text{px}$), *tablet* ($768\text{px}$), serta *mobile* ($360\text{px}–414\text{px}$).
3. **Kualitas Kode & Quality Gates (`rules.md`):** Kode modular (Server-First RSC), lolos pengecekan `npx tsc --noEmit` (0 errors), `npm run lint`, dan `npm run build` sukses 100% sebelum di-merge ke `develop`.
4. **Performa, Caching & SEO Dasar:** Aset gambar teroptimasi (`next/image` WebP), metadata dinamis (`generateMetadata`) terpasang, dan mutasi data CMS memicu `revalidateTag` secara akurat.
5. **Keamanan & Otorisasi Berlapis:** Rute `/admin/*` terlindungi Middleware dan setiap *Server Action* memvalidasi sesi serta peran (`developer`, `super_admin`, `redaktur`); konten *Rich Text* tersanitasi dari XSS.
6. **QA & Review:** Sudah diuji pada *staging environment* (`develop` preview) dan disetujui oleh Project Manager / Tech Lead.

---

## 2. Pemecahan Tiketing MVP (Epics & Stories)

### EPIC 1: Fondasi Proyek Next.js, Database Drizzle ORM & RBAC

Fokus pada penyiapan infrastruktur kode, skema database PostgreSQL, penyimpanan media/PDF, dan autentikasi berbasis peran.

#### `AFSA-101` — Setup Proyek Next.js, Konfigurasi Palet Tailwind, Skema Drizzle ORM & SEO Dasar

* **Tipe:** Technical Task | **Prioritas:** Highest | **Estimasi:** 3 SP
* **Branch Target:** `feature/afsa-101-setup-drizzle`
* **Deskripsi:** Menyiapkan proyek Next.js (App Router, TypeScript), konfigurasi token warna Hijau Tua & Putih di Tailwind CSS, skema database Drizzle ORM (`src/db/schema.ts`), skrip `seed.ts` idempoten, koneksi Supabase Storage, serta `/sitemap.xml` dan `/robots.txt`.
* **Acceptance Criteria:**
  * [ ] Aplikasi Next.js berjalan di lokal dan staging dengan token desain `#14532D`, `#00A650`, `#FFFFFF`, `#F4F7F5`, `#111827`, `#DC2626`, dan `#D97706`.
  * [ ] Seluruh 9 tabel (`users`, `categories`, `tags`, `articles`, `article_tags`, `programs`, `inquiries`, `ad_slots`, `site_settings`) dan enum pada `database-schema-afsahunainstitute.md` berhasil dimigrasi via `drizzle-kit`.
  * [ ] Skrip `src/db/seed.ts` berhasil mengisi akun awal admin/redaksi serta hierarki kategori navigasi 3 tingkat secara idempoten.
  * [ ] Endpoint `/sitemap.xml` dan `/robots.txt` dapat diakses publik dan menghasilkan daftar URL dinamis.

#### `AFSA-102` — Autentikasi CMS (`/admin/login`), Middleware & Otorisasi RBAC Server Actions

* **Tipe:** Story | **Prioritas:** Highest | **Estimasi:** 5 SP
* **Branch Target:** `feature/afsa-102-auth-rbac`
* **Deskripsi:** Membangun halaman login internal `/admin/login`, proteksi rute `/admin/*` via Middleware, serta *helper* validasi peran (`developer`, `super_admin`, `redaktur`) pada *Server Actions* dan manajemen pengguna `/admin/pengguna`.
* **Acceptance Criteria:**
  * [ ] Pengguna internal dapat login dengan email & kata sandi; akun dengan `is_active = false` ditolak masuk.
  * [ ] Akses langsung ke `/admin/*` tanpa sesi valid otomatis dialihkan ke `/admin/login`.
  * [ ] `redaktur` dapat mengakses modul publikasi, program, proofreading, kategori/tag, dan pendaftar, namun ditolak saat mengakses `/admin/iklan`, `/admin/halaman-statis`, `/admin/pengguna`, maupun `/admin/pengaturan`.
  * [ ] Pada `/admin/pengguna`, `super_admin` / `developer` dapat menambah akun redaksi dan melakukan *soft delete* (`is_active = false`) tanpa menghapus riwayat artikel penulis.

---

### EPIC 2: Layout Global, Navigasi Multi-Level & Beranda Hybrid

Fokus pada kerangka antarmuka publik yang menggabungkan gaya portal literasi/editorial dan etalase program pelatihan.

#### `AFSA-201` — Top Utility Bar, Main Navbar Multi-Level, Footer & Floating WhatsApp

* **Tipe:** Story | **Prioritas:** High | **Estimasi:** 5 SP
* **Branch Target:** `feature/afsa-201-global-layout-nav`
* **Deskripsi:** Mengimplementasikan *Top Utility Bar* (`#14532D`), *Announcement Bar* opsional, *Sticky Main Navbar* dengan 9 menu utama & sub-menu bertingkat hingga level 3, *Footer*, dan *Floating WhatsApp Button*.
* **Acceptance Criteria:**
  * [ ] *Top Utility Bar* menampilkan tanggal berjalan, waktu WIB, tautan media sosial, tombol **Kirim Tulisan** (`/bantuan#kirim-tulisan`), dan ikon pencarian global.
  * [ ] *Main Navbar* menampilkan 9 menu: **Beranda**, **Katalog Kelas**, **Kelas Intensif**, **Proofreading**, **Esai**, **Artikel**, **Tentang**, **Kontak**, dan **Bantuan**, dengan kapsul aktif `#14532D`.
  * [ ] Sub-menu **Katalog Kelas** memuat *Bahasa Arab*, *Islamic Studies* (sub-menu level 3: *Al-Qur'an* dan *Kajian Turats*), *Pendampingan Tugas Akhir (Skripsi dan Tesis)*, dan *Pendampingan Riset Artikel*.
  * [ ] Sub-menu **Kelas Intensif** memuat *Kelas Penelitian Kuantitatif*, *Kelas Penelitian Kualitatif*, *Kelas Privat*, dan *Kelas Kelompok*.
  * [ ] Di layar mobile (`< 1024px`), navigasi berubah menjadi *drawer/accordion* tanpa *horizontal overflow*.
  * [ ] *Floating WhatsApp Button* mengambil nomor dari `site_settings` dan tidak menutupi kontrol navigasi.

#### `AFSA-202` — Halaman Beranda Hybrid (`/`) & Dashboard Ringkasan CMS (`/admin`)

* **Tipe:** Story | **Prioritas:** High | **Estimasi:** 5 SP
* **Branch Target:** `feature/afsa-202-homepage-hybrid`
* **Deskripsi:** Membangun halaman beranda dua kolom bagian atas (*Hero Featured Slider* 8 kolom + *Sidebar Kajian & Artikel Populer* 4 kolom), *Ticker Info Terkini*, *Grid Pilar Program*, *Sorotan Katalog Kelas (Online/Offline)*, *Esai & Artikel Terbaru*, serta dashboard statistik `/admin`.
* **Acceptance Criteria:**
  * [ ] *Hero Slider* menampilkan maksimal 5 tulisan `published` dengan `is_headline = true`; *Sidebar* menampilkan tulisan `is_editors_pick = true` / populer dengan header `#14532D`.
  * [ ] *Grid Pilar Program* menampilkan 4 kartu ringkas berlatar `#F4F7F5` (*Katalog Kelas*, *Kelas Intensif*, *Proofreading*, *Esai & Kajian*).
  * [ ] *Sorotan Katalog Kelas* menampilkan program `is_featured = true` lengkap dengan badge **Online** (`#00A650`) atau **Offline** (`#D97706`), badge promo, dan harga.
  * [ ] Halaman `/admin` menampilkan ringkasan jumlah tulisan per status, program aktif, dan *lead* berstatus `baru`.

---

### EPIC 3: Modul CMS & Publikasi (Esai, Berita Keilmuan & Kajian Naskah PDF)

Fokus pada alur kerja redaksi (`/admin/publikasi`, `/admin/kategori-tag`) dan pengalaman baca publik (`/esai`, `/artikel`).

#### `AFSA-301` — CMS Manajemen Publikasi (`/admin/publikasi`) & Taksonomi (`/admin/kategori-tag`)

* **Tipe:** Story | **Prioritas:** High | **Estimasi:** 5 SP
* **Branch Target:** `feature/afsa-301-cms-publications`
* **Deskripsi:** Menyediakan form pembuatan/penyuntingan *Esai* dan *Artikel* (termasuk input kontributor eksternal via email), sanitasi *Rich Text* dengan dukungan kutipan Arab RTL, unggah sampul & PDF kajian ke Supabase Storage, serta CRUD kategori/tag.
* **Acceptance Criteria:**
  * [ ] Redaktur/Admin dapat memilih tipe (`esai` atau `artikel`), kategori, tag, gambar sampul (maks. 2 MB), dan status (`draft`, `review`, `published`).
  * [ ] Tersedia kolom opsional kontributor eksternal (`guest_author_name`, `guest_author_affiliation`), metadata berita (`event_date`, `event_location`), dan metadata kajian (`abstract`, `references_text`, unggah file `.pdf` maks. 15 MB).
  * [ ] Tersedia saklar `is_headline` dan `is_editors_pick`; menyimpan/mengubah status memicu `revalidateTag('articles')` dan `revalidateTag('homepage')`.
  * [ ] HTML konten disanitasi di sisi server sebelum disimpan dan mendukung blok kutipan Arab `dir="rtl"`.
  * [ ] Halaman `/admin/kategori-tag` mendukung pengelolaan kategori hingga 3 tingkat (`parent_id`) dan tag.

#### `AFSA-302` — Halaman Indeks & Pencarian/Filter Esai (`/esai`) dan Artikel (`/artikel`)

* **Tipe:** Story | **Prioritas:** High | **Estimasi:** 3 SP
* **Branch Target:** `feature/afsa-302-publication-index`
* **Deskripsi:** Membangun halaman indeks publik `/esai` dan `/artikel` menggunakan *React Server Components* dengan pencarian kata kunci, filter kategori/tag/penulis berbasis URL query params, dan paginasi.
* **Acceptance Criteria:**
  * [ ] `/esai` hanya memuat tulisan `type = 'esai'` & `status = 'published'`; `/artikel` hanya memuat tulisan `type = 'artikel'` & `status = 'published'`.
  * [ ] Pencarian kata kunci (`?q=`) serta filter `?kategori=`, `?tag=`, dan `?penulis=` bekerja akurat dan mempertahankan state URL.
  * [ ] Menampilkan paginasi yang rapi serta pesan *empty state* jika tidak ada tulisan yang cocok.

#### `AFSA-303` — Halaman Baca Detail (`/esai/[slug]`, `/artikel/[slug]`) & Unduh PDF Kajian

* **Tipe:** Story | **Prioritas:** High | **Estimasi:** 5 SP
* **Branch Target:** `feature/afsa-303-article-detail-pdf`
* **Deskripsi:** Membangun halaman baca dua kolom dengan tipografi editorial `#111827`, render kondisional metadata berita/abstrak/daftar pustaka, tombol **Unduh PDF Kajian Lengkap**, rekomendasi 1 program kelas relevan, tombol bagikan, dan *Open Graph* dinamis.
* **Acceptance Criteria:**
  * [ ] Menampilkan nama penulis internal atau `guest_author_name` (+ afiliasi jika ada), tanggal terbit, waktu baca, dan gambar sampul 16:9.
  * [ ] Blok *Tanggal/Lokasi Peristiwa*, *Abstrak*, *Daftar Pustaka*, dan tombol *Unduh PDF Kajian* hanya tampil apabila datanya tersedia; klik tombol PDF mengunduh langsung dari URL CDN.
  * [ ] Teks Arab di dalam konten dirender menggunakan font Arab yang terbaca jelas (`dir="rtl"`).
  * [ ] Tersedia tombol bagikan cepat (WhatsApp, X, Facebook, Salin Tautan) dan `generateMetadata` mengisi *Open Graph* secara dinamis.

---

### EPIC 4: Modul Katalog Kelas, Kelas Intensif (Online/Offline), Proofreading & Leads

Fokus pada etalase program ala **Tempo Institute**, validasi metode pelaksanaan **Online / Offline**, dan pencatatan *inquiries*.

#### `AFSA-401` — CMS Manajemen Program Kelas (`/admin/program`) & Layanan Proofreading (`/admin/proofreading`)

* **Tipe:** Story | **Prioritas:** High | **Estimasi:** 5 SP
* **Branch Target:** `feature/afsa-401-cms-programs`
* **Deskripsi:** Membangun CRUD program untuk **Katalog Kelas** dan **Kelas Intensif** dengan validasi wajib lokasi untuk mode *Offline*/*Hybrid*, serta form pengelolaan konten layanan **Proofreading** di `site_settings`.
* **Acceptance Criteria:**
  * [ ] Admin/Redaktur dapat menambah/mengedit program pada `katalog_kelas` atau `kelas_intensif` beserta sub-kategorinya, poster 16:9, pengajar, jadwal, silabus, harga normal/diskon, badge promo, dan status pendaftaran (`open`, `limited`, `closed`).
  * [ ] Jika `delivery_mode` dipilih `offline` atau `hybrid`, *Server Action* menolak penyimpanan apabila `offline_location` kosong.
  * [ ] Halaman `/admin/proofreading` memungkinkan pengelolaan deskripsi layanan, jenis dokumen yang diterima, estimasi waktu pengerjaan, dan panduan tarif.
  * [ ] Mutasi data program memicu `revalidateTag('programs')` dan `revalidateTag('homepage')`.

#### `AFSA-402` — Halaman Katalog Kelas (`/katalog-kelas`) & Kelas Intensif (`/kelas-intensif`) Berfilter

* **Tipe:** Story | **Prioritas:** High | **Estimasi:** 5 SP
* **Branch Target:** `feature/afsa-402-course-catalog`
* **Deskripsi:** Membangun halaman katalog dua kolom (*Sidebar Filter* kategori & mode **Online / Offline / Hybrid** + *Grid Kartu Program*) dengan desain palet Hijau Tua & Putih.
* **Acceptance Criteria:**
  * [ ] *Sidebar Filter* (menjadi *drawer* di mobile) dapat menyaring program berdasarkan kategori/sub-kategori dan `delivery_mode` (`online`, `offline`, `hybrid`).
  * [ ] Kartu program menampilkan poster, badge mode (**Online** `#00A650` / **Offline** `#D97706`), badge promo, kota lokasi (jika *Offline*/*Hybrid*), harga coret/diskon, dan tautan ke `/program/[slug]`.
  * [ ] Akses sub-menu dari navbar (misal `/katalog-kelas?kategori=kajian-turats`) otomatis mengaktifkan filter kategori terkait.
  * [ ] Halaman `/katalog-kelas` dan `/kelas-intensif` bebas dari penayangan banner iklan.

#### `AFSA-403` — Halaman Detail Program (`/program/[slug]`), Proofreading (`/proofreading`) & Form Konversi WhatsApp

* **Tipe:** Story | **Prioritas:** High | **Estimasi:** 5 SP
* **Branch Target:** `feature/afsa-403-program-detail-conversion`
* **Deskripsi:** Membangun halaman detail program dan halaman `/proofreading`, dilengkapi formulir pendaftaran/pengajuan yang menyimpan data ke tabel `inquiries` sebelum mengarahkan pengguna ke WhatsApp admin.
* **Acceptance Criteria:**
  * [ ] Halaman `/program/[slug]` menampilkan rincian silabus, jadwal, pengajar, mode pelaksanaan, lokasi (jika *Offline*/*Hybrid*), biaya, dan status pendaftaran.
  * [ ] Halaman `/proofreading` menampilkan cakupan layanan, jenis dokumen, alur pengerjaan, dan formulir pengajuan layanan.
  * [ ] Pengiriman formulir memvalidasi input, menyimpan record ke `inquiries` dengan status `baru`, dan mengembalikan URL `https://wa.me/...` berisi template pesan terformat otomatis.
  * [ ] Jika `registration_status = 'closed'`, formulir pendaftaran program dinonaktifkan dan menampilkan info kelas ditutup.

#### `AFSA-404` — CMS Manajemen Pendaftar & Pengajuan Proofreading (`/admin/pendaftar`)

* **Tipe:** Story | **Prioritas:** Medium | **Estimasi:** 3 SP
* **Branch Target:** `feature/afsa-404-cms-inquiries`
* **Deskripsi:** Menyediakan tabel monitoring *leads* masuk di `/admin/pendaftar` untuk melacak tindak lanjut calon peserta kelas dan pemesan *Proofreading*.
* **Acceptance Criteria:**
  * [ ] Menampilkan daftar `inquiries` dengan filter tipe (`program` / `proofreading`) dan status (`baru`, `dihubungi`, `terkonfirmasi`, `batal`).
  * [ ] Admin/Redaktur dapat mengubah status tindak lanjut, membuka langsung chat WhatsApp ke nomor pendaftar, serta mengekspor daftar ke file CSV.

---

### EPIC 5: Halaman Informasi Lembaga & Manajemen Slot Banner Iklan

Fokus pada halaman statis lembaga, panduan kontributor eksternal, serta kontrol banner iklan non-intrusif.

#### `AFSA-501` — Halaman Tentang (`/tentang`), Kontak (`/kontak`), Bantuan (`/bantuan`) & CMS Halaman Statis

* **Tipe:** Story | **Prioritas:** Medium | **Estimasi:** 3 SP
* **Branch Target:** `feature/afsa-501-static-pages`
* **Deskripsi:** Membangun tiga halaman informasi publik beserta editor CMS-nya pada `/admin/halaman-statis` dan `/admin/pengaturan`.
* **Acceptance Criteria:**
  * [ ] `/tentang` menampilkan profil lembaga, visi-misi studi naskah/bahasa, dan tim keilmuan.
  * [ ] `/kontak` menampilkan alamat sekretariat, nomor WhatsApp resmi, email redaksi/admin, jam operasional, dan tautan media sosial.
  * [ ] `/bantuan` memuat FAQ terstruktur dan bagian khusus `#kirim-tulisan` lengkap dengan syarat naskah dan tombol `mailto:` ke email redaksi.
  * [ ] `super_admin` dan `developer` dapat memperbarui seluruh konten halaman tersebut serta pengaturan global (`announcement_bar`, nomor WA, medsos) melalui CMS.

#### `AFSA-502` — CMS & Komponen Penayangan Slot Banner Iklan Terkendali (`/admin/iklan`)

* **Tipe:** Story | **Prioritas:** Medium | **Estimasi:** 3 SP
* **Branch Target:** `feature/afsa-502-ad-slots`
* **Deskripsi:** Membangun CRUD slot iklan di `/admin/iklan` (khusus `super_admin` & `developer`) dan komponen penayangan iklan pada zona yang diizinkan.
* **Acceptance Criteria:**
  * [ ] Admin dapat menambah/mengedit banner iklan dengan pilihan penempatan terbatas pada `home_middle`, `article_sidebar`, dan `article_bottom`, gambar desktop/mobile, URL tujuan, `start_date`, `end_date`, dan saklar `is_active`.
  * [ ] Komponen iklan hanya dirender jika `is_active = true` dan waktu saat ini berada dalam rentang `start_date`–`end_date`; jika tidak, komponen mengembalikan `null` tanpa menyisakan ruang kosong.
  * [ ] Slot iklan **tidak pernah muncul** pada halaman `/katalog-kelas`, `/kelas-intensif`, `/program/[slug]`, maupun `/proofreading`.

---

## 3. Rekomendasi Pembagian Sprint MVP (2 Minggu / Sprint)

| Sprint | Fokus Utama | Tiket yang Dikerjakan | Output Demo di Akhir Sprint |
| :--- | :--- | :--- | :--- |
| **Sprint 1** | Fondasi Next.js + Drizzle ORM, RBAC, Navigasi Global & Modul Publikasi Editorial | `AFSA-101`, `AFSA-102`, `AFSA-201`, `AFSA-301`, `AFSA-302`, `AFSA-303` | Admin/Redaktur dapat login ke `/admin`, mengelola taksonomi, dan menerbitkan *Esai* & *Artikel/Kajian* (lengkap dengan teks Arab RTL & PDF); pengunjung dapat menjelajah, mencari, dan membaca tulisan. |
| **Sprint 2** | Beranda Hybrid, Katalog Kelas (Online/Offline), Proofreading, Leads & Slot Iklan | `AFSA-202`, `AFSA-401`, `AFSA-402`, `AFSA-403`, `AFSA-404`, `AFSA-501`, `AFSA-502` | Produk MVP lengkap siap rilis `v1.0.0`: Beranda Hybrid aktif, Katalog Kelas berfilter Online/Offline jalan, form pendaftaran tersimpan ke `inquiries` & terhubung ke WhatsApp, halaman statis & slot iklan terkendali siap. |
```

Pembaruan sprint backlog (`v1.2`) sudah disinkronkan dengan seluruh spesifikasi teknis terakhir. Apakah kita siap mulai mengeksekusi tiket pertama Sprint 1 (`AFSA-101`) sekarang?