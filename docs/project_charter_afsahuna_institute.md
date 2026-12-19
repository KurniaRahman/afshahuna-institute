# PROJECT CHARTER

## Pengembangan Platform Web Afsahuna Institute (`afsahunainstitute`)

### 1. Informasi Umum Proyek

* **Nama Proyek:** Pengembangan Website Resmi Afsahuna Institute (`afsahunainstitute`)

* **Pemilik Proyek / Klien:** Afsahuna Institute

* **Peran Penyusun:** Project Manager & Software Architect

* **Tanggal Penyusunan:** 4 Desember 2026

* **Status Dokumen:** Draft v1.1 (Pembaruan Konsep UI/UX Hybrid Mojok x Tempo Institute & Mode Pelatihan Online/Offline)

### 2. Latar Belakang & Visi Proyek

**Afsahuna Institute** merupakan lembaga pusat studi naskah dan bahasa yang berfokus pada pendalaman ilmu-ilmu keislaman melalui pendekatan kebahasaan, riset akademik, serta layanan pendampingan ilmiah.

Untuk menjangkau masyarakat umum dan kalangan akademik (mahasiswa S1/S2 serta peneliti), platform ini mengusung pendekatan desain **Hybrid Editorial & Course Catalog** yang memadukan dua referensi utama:

1. **Gaya Editorial & Publikasi (Inspirasi Mojok):** Menonjolkan kenyamanan baca, *featured headline slider* untuk tulisan utama, pengelompokan rubrik yang jelas (Esai & Artikel kajian/berita), tombol aksi *Kirim Tulisan*, serta *widget* kurasi *Pilihan Redaksi*.

2. **Gaya Katalog Program & Pelatihan (Inspirasi Tempo Institute):** Menampilkan daftar kelas secara terstruktur dalam format *card grid* lengkap dengan *sidebar filter* (Kategori Program & Mode Pelatihan: **Online / Offline**), lencana status kelas (*Promo / Kuota Terbatas*), informasi harga/diskon, serta tombol konsultasi cepat via WhatsApp.

**Visi Platform:**
Menjadi portal rujukan keilmuan bahasa dan studi Islam berbasis naskah yang kredibel, nyaman dibaca layaknya media intelektual modern, cepat diakses, ramah mesin pencari (SEO-first), serta efektif mengonversi kebutuhan akademik pengunjung ke dalam program kelas (Online/Offline) dan layanan Afsahuna Institute.

### 3. Tujuan Bisnis & Sasaran Terukur (Objectives)

1. **Otoritas Keilmuan & Publikasi Editorial:** Menyediakan ruang publikasi berkualitas tinggi untuk **Esai** dan **Artikel** (kajian naskah, studi bahasa, dan berita keilmuan) dengan tata letak editorial yang bersih, fitur pencarian, filter, referensi, dan unduhan PDF kajian.

2. **Etalase Program Edukasi & Layanan Akademik:** Menyajikan **Katalog Kelas**, **Kelas Intensif** (dengan pilihan metode **Online** maupun **Offline**), serta layanan **Proofreading** melalui sistem katalog berfilter dan alur pendaftaran/konsultasi yang ringkas.

3. **Optimasi Performa & Visibilitas Organik (SEO):** Menjamin kecepatan muat halaman pada perangkat seluler maupun desktop serta struktur metadata yang dioptimalkan untuk kata kunci utama di mesin pencari.

4. **Kesiapan Operasional & Monetisasi:** Menyediakan CMS internal dengan pemisahan hak akses yang aman serta manajemen slot banner iklan/promo program secara terukur tanpa mengganggu kenyamanan baca.

### 4. Ruang Lingkup Proyek (Scope)

#### A. In-Scope (Termasuk dalam Pengembangan)

1. **Halaman Publik & Navigasi Utama (Hybrid Editorial & Course Portal):**

   * **Header & Navigasi Terstruktur:**

     * *Top Bar* utilitas (tautan media sosial resmi, tombol cepat **Kirim Tulisan**, ikon pencarian global, serta opsi pengumuman/banner promo kelas di bagian atas saat dibutuhkan).

     * Menu Navigasi Utama: **Beranda**, **Katalog Kelas** (*Bahasa Arab*, *Islamic Studies* \[sub-menu: *Al-Qur'an*, *Kajian Turats*\], *Pendampingan Tugas Akhir \[Skripsi & Tesis\]*, *Pendampingan Riset Artikel*), **Kelas Intensif** (*Kelas Penelitian Kuantitatif*, *Kelas Penelitian Kualitatif*, *Kelas Privat*, *Kelas Kelompok*), **Proofreading**, **Esai**, **Artikel**, **Tentang**, **Kontak**, dan **Bantuan**.

   * **Beranda (Landing Page Hybrid):**

     * *Hero Featured Slider* (gaya editorial Mojok) untuk menyoroti tulisan/kajian utama.

     * Bagian *Pilihan Redaksi* & daftar publikasi terbaru (*Esai* dan *Artikel*).

     * Bagian *Program & Kelas Terdekat* (kartu program dengan label Online/Offline) serta *floating button* konsultasi WhatsApp.

   * **Modul Katalog Kelas & Kelas Intensif (Gaya Tempo Institute):**

     * Tata letak dua kolom: **Sidebar Filter** (Kategori Program, Tipe Kelas, dan Metode Pelatihan: **Online** / **Offline**) dan **Grid Kartu Kelas** (poster/thumbnail kelas, badge status/promo, judul program, informasi harga/diskon, metode pelaksanaan, serta halaman detail silabus & pendaftaran/konsultasi).

   * **Modul Layanan Proofreading:**

     * Halaman informasi layanan penyuntingan naskah akademik/kebahasaan, cakupan layanan, ketentuan dokumen, dan alur pemesanan/konsultasi.

   * **Modul Publikasi: Esai & Artikel (Gaya Editorial):**

     * Halaman indeks dan halaman baca dengan tipografi nyaman, metadata penulis/pemateri, tanggal/lokasi (untuk berita), abstrak, daftar pustaka/referensi (untuk kajian), estimasi waktu baca, tombol bagikan, unduh PDF kajian, pencarian kata kunci, serta filter (kategori, tag, penulis).

   * **Halaman Informasi & Pendukung:**

     * **Tentang** (profil lembaga & tim keilmuan), **Kontak** (saluran komunikasi resmi), dan **Bantuan** (FAQ, panduan pendaftaran kelas Online/Offline, serta ketentuan **Kirim Tulisan** bagi kontributor eksternal via email redaksi).

2. **Sistem Manajemen Konten (CMS / Admin Dashboard):**

   * Manajemen konten *Esai*, *Artikel* (termasuk kurasi *Headline Slider* dan *Pilihan Redaksi*), *Katalog Kelas*, *Kelas Intensif* (termasuk pengaturan atribut **Online / Offline**, label promo, harga/diskon, jadwal, dan lokasi untuk kelas Offline), serta layanan *Proofreading*.

   * Manajemen kategori, tag, profil penulis/pemateri, serta pengaturan slot banner iklan/promo mandiri.

   * Alur status publikasi (*Draft*, *Review*, *Published*).

3. **Manajemen Hak Akses (RBAC):**

   * **Developer / System Admin:** Pemeliharaan teknis, konfigurasi sistem, keamanan, dan pencadangan.

   * **Super Admin:** Pengelolaan penuh operasional website, pengguna internal, pengaturan navigasi/halaman, dan publikasi.

   * **Redaktur / Editor:** Penyuntingan, peninjauan, persetujuan, serta penambahan/pembaruan konten *Esai*, *Artikel*, dan program kelas.

4. **Fondasi Teknis, SEO & Iklan:**

   * Rendering ramah SEO (SSR/SSG), *sitemap* otomatis, skema *Open Graph*, dan optimasi aset gambar/dokumen.

   * Manajemen slot iklan internal yang terkendali (non-intrusif) pada area yang ditentukan.

#### B. Out-of-Scope (Di Luar Cakupan Fase Awal)

* Sistem *Learning Management System* (LMS) internal (ruang kelas virtual terintegrasi, ujian daring, absensi otomatis, dan *video streaming* berbayar di dalam web).

* Sistem keranjang belanja (*shopping cart*) multi-item dan *payment gateway* otomatis (pendaftaran kelas/layanan pada fase awal diarahkan ke formulir pendaftaran/konfirmasi WhatsApp admin).

* Akun login peserta kelas maupun portal login mandiri kontributor eksternal (pengiriman naskah eksternal diarahkan melalui panduan tombol **Kirim Tulisan** ke email resmi redaksi).

* Integrasi jaringan iklan otomatis pihak ketiga (Google AdSense/programmatic) pada rilis awal; sistem menyiapkan slot banner iklan terkelola secara mandiri terlebih dahulu.

### 5. Gambaran Arsitektur & Pendekatan Teknis

* **Pendekatan Rendering:** Menggunakan arsitektur web modern berbasis *Server-Side Rendering* (SSR) atau *Hybrid Rendering* untuk menjamin kecepatan muat awal dan indeksasi SEO optimal pada seluruh halaman publik (*Esai*, *Artikel*, *Katalog Kelas*, dan *Kelas Intensif*).

* **Pemisahan Konten & Aset:** Data terstruktur disimpan dalam *Relational Database* (PostgreSQL/MySQL), sedangkan berkas lampiran PDF kajian, poster kelas, dan sampul artikel disimpan secara terpisah pada *Object Storage* / direktori teroptimasi agar tidak membebani kueri basis data.

* **Desain Responsif & Konsistensi Visual Hybrid:** Menjaga keseimbangan visual antara nuansa **editorial yang hangat dan mudah dibaca** (pada modul Esai/Artikel) dengan **struktur katalog yang informatif dan berorientasi konversi** (pada modul Kelas & Proofreading), didukung tipografi yang ramah teks panjang maupun kutipan bahasa Arab/transliterasi.

### 6. Pemangku Kepentingan & Peran (Stakeholders)

| Peran | Pihak / Deskripsi Tugas | 
| ----- | ----- | 
| **Project Sponsor / Owner** | Pimpinan Afsahuna Institute (Pengambil keputusan akhir bisnis, program, dan persetujuan rilis) | 
| **Project Manager & Architect** | Penyusun spesifikasi sistem (PRD), desain arsitektur, skema data, dan pengawal kualitas pengembangan | 
| **Developer / System Admin** | Bertanggung jawab atas implementasi kode, deployment, keamanan server, dan pemeliharaan teknis | 
| **Super Admin & Redaktur** | Tim operasional Afsahuna Institute yang mengelola naskah, menyunting konten, dan memperbarui jadwal kelas | 

### 7. Risiko Utama & Strategi Mitigasi

| No | Risiko | Dampak | Strategi Mitigasi | 
| ----- | ----- | ----- | ----- | 
| 1 | **Inkonsistensi Visual Antara Gaya Editorial (Mojok) & Katalog (Tempo Institute)** | Tampilan website terasa terpecah menjadi dua situs berbeda | Menetapkan *Design System* tunggal (palet warna utama lembaga, tipografi konsisten, komponen tombol & kartu terstandar) yang menjembatani halaman baca dan halaman katalog. | 
| 2 | **Kepadatan Struktur Menu (9 Menu Utama & Multi-level)** | Tampilan navigasi pada layar kecil terasa penuh dan membingungkan pengunjung | Menggunakan *Top Bar* utilitas untuk tombol **Kirim Tulisan**, pencarian, dan media sosial (seperti pola Mojok), serta merapikan *dropdown* bertingkat di desktop dan *accordion* di mobile. | 
| 3 | **Perbedaan Kebutuhan Data Kelas Online vs Offline** | Informasi teknis kelas (misal: alamat lokasi untuk *Offline* vs tautan/platform untuk *Online*) tidak lengkap | Menyediakan atribut kondisional pada CMS kelas sehingga admin wajib mengisi lokasi/kota saat memilih mode *Offline* atau *Hybrid*. | 
| 4 | **Penurunan Performa akibat Ukuran PDF & Gambar Poster** | Waktu muat halaman melambat dan memengaruhi peringkat SEO | Membatasi ukuran unggahan, melakukan kompresi gambar otomatis (WebP), serta memuat file PDF hanya saat pengguna menekan tombol unduh dokumen. | 
| 5 | **Penempatan Iklan Mengganggu Pengalaman Baca & Konversi Kelas** | Menurunkan kredibilitas akademik dan mengalihkan perhatian calon peserta kelas | Membatasi slot iklan hanya pada zona terukur di area publikasi (*Artikel*/*Esai*/*Beranda*) dan menonaktifkannya di dalam halaman detail kelas dan layanan *Proofreading*. | 

### 8. Tahapan Kerja (High-Level Milestones)

1. **Fase 1 – Inisiasi & Perencanaan (Saat Ini):** Tinjauan & persetujuan *Project Charter v1.1* -> Penyusunan *Product Requirements Document* (PRD) & *Information Architecture* (IA).

2. **Fase 2 – Desain Sistem & UI/UX:** Perancangan *wireframe* halaman utama (Hybrid Editorial + Katalog Filter Online/Offline), alur navigasi, skema basis data, dan spesifikasi CMS.

3. **Fase 3 – Pengembangan Inti (Development):** Implementasi frontend publik (SEO & tipografi), backend CMS, manajemen RBAC, modul katalog kelas berfilter, unggah/unduh PDF, serta slot iklan.

4. **Fase 4 – Pengujian & Optimasi (QA):** Uji fungsionalitas lintas perangkat, uji kecepatan muat (*Core Web Vitals*), dan uji alur publikasi redaksi.

5. **Fase 5 – Peluncuran & Serah Terima:** *Deployment* ke domain produksi `afsahunainstitute`, pelatihan penggunaan CMS untuk Super Admin & Redaktur, serta pemantauan pasca-rilis.

### 9. Poin Konfirmasi Sebelum Menyusun PRD

Mohon tinjau pembaruan *Project Charter v1.1* di atas dan konfirmasi tiga hal berikut sebelum kita lanjut ke penyusunan **PRD** dan **Skema Database**:

1. Apakah perpaduan gaya tampilan (Beranda & Publikasi bergaya editorial **Mojok**, Katalog Kelas & Filter Online/Offline bergaya **Tempo Institute**) sudah sesuai dengan gambaran yang diinginkan?

2. Untuk pendaftaran **Katalog Kelas**, **Kelas Intensif**, dan **Proofreading**, apakah peserta cukup mengisi formulir singkat di halaman detail yang datanya tersimpan di dashboard admin sekaligus diteruskan ke WhatsApp admin?

3. Apakah sudah ada pilihan *tech stack* yang akan dipakai tim developer (misalnya Laravel, Next.js, atau WordPress custom)?