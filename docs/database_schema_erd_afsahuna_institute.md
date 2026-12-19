# DATABASE SCHEMA & ENTITY RELATIONSHIP DIAGRAM (ERD)

## Platform Web Afsahuna Institute (`afsahunainstitute`)

* **Versi Dokumen:** 1.0 (MVP Baseline)

* **Database Engine:** PostgreSQL 15+ (Supabase)

* **ORM Target:** Drizzle ORM (`drizzle-orm/pg-core`)

* **Referensi Dokumen:** `prd-afsahunainstitute.md`

## 1. Diagram Relasi Entitas (ERD)

```
+------------------+       1:N       +-------------------+
|      users       |---------------->|     articles      |
+------------------+                 +-------------------+
| id (PK)          |                  | id (PK)           |
| name             |                  | type (esai/artikel)|
| email (UNIQUE)   |                  | title             |
| password_hash    |                  | slug (UNIQUE)     |
| role             |                  | author_id (FK)    |
| bio              |                  | category_id (FK)  |---+
| avatar_url       |                  | event_date        |   |
| is_active        |                  | event_location    |   |
+------------------+                  | abstract          |   |
                                      | references_text   |   |
+------------------+                  | pdf_url           |   |
|   categories     |<-----------------+ is_headline       |   |
+------------------+       N:1        | is_editors_pick   |   |
| id (PK)          |                  | status            |   |
| name             |                  | published_at      |   |
| slug (UNIQUE)    |                  +-------------------+   |
| module           |                           | 1            |
| parent_id (FK)   |---+                       |              |
+------------------+   | (Self-Ref)            | N            |
         ^             |              +-------------------+   |
         +-------------+              |   article_tags    |   |
         |                            +-------------------+   |
         | 1:N                        | article_id (PK,FK)|   |
         v                            | tag_id (PK,FK)    |   |
+------------------+                  +-------------------+   |
|    programs      |                           | N            |
+------------------+                           | 1            |
| id (PK)          |                  +-------------------+   |
| group_type       |                  |       tags        |   |
| category_id (FK) |<-----------------+-------------------+   |
| title            |                  | id (PK)           |   |
| slug (UNIQUE)    |                  | name              |   |
| delivery_mode    |                  | slug (UNIQUE)     |   |
| offline_location |                  +-------------------+   |
| price            |                                          |
| discount_price   |                  +-------------------+   |
| status           |                  |     ad_slots      |   |
+------------------+                  +-------------------+   |
         | 1                          | id (PK)           |   |
         |                            | placement         |   |
         | N                          | start_date        |   |
+------------------+                  | end_date          |   |
|    inquiries     |                  | is_active         |   |
+------------------+                  +-------------------+   |
| id (PK)          |                                          |
| inquiry_type     |                  +-------------------+   |
| program_id (FK)  |                  |   site_settings   |   |
| full_name        |                  +-------------------+   |
| whatsapp_number  |                  | key (PK)          |   |
| selected_mode    |                  | value (JSONB)     |   |
| status           |                  +-------------------+   |
+------------------+

```

## 2. Spesifikasi Tabel & Indeks

### 2.1 Enum Types (PostgreSQL Enums)

* `user_role`: `'developer'`, `'super_admin'`, `'redaktur'`

* `category_module`: `'publikasi'`, `'katalog_kelas'`, `'kelas_intensif'`

* `article_type`: `'esai'`, `'artikel'`

* `publish_status`: `'draft'`, `'review'`, `'published'`

* `program_group`: `'katalog_kelas'`, `'kelas_intensif'`

* `delivery_mode`: `'online'`, `'offline'`, `'hybrid'`

* `registration_status`: `'open'`, `'limited'`, `'closed'`

* `inquiry_type`: `'program'`, `'proofreading'`

* `inquiry_status`: `'baru'`, `'dihubungi'`, `'terkonfirmasi'`, `'batal'`

* `ad_placement`: `'home_middle'`, `'article_sidebar'`, `'article_bottom'`

### 2.2 Detail Tabel Utama

1. **`users`** (Pengguna Internal / Redaksi / Admin)

   * `id`: `UUID` (Primary Key, Default `gen_random_uuid()`)

   * `name`: `VARCHAR(120)` (NOT NULL)

   * `email`: `VARCHAR(150)` (NOT NULL, UNIQUE)

   * `password_hash`: `TEXT` (NOT NULL)

   * `role`: `user_role` (NOT NULL, Default `'redaktur'`)

   * `bio`: `TEXT` (Nullable — ditampilkan di halaman profil/baca artikel)

   * `avatar_url`: `TEXT` (Nullable)

   * `is_active`: `BOOLEAN` (NOT NULL, Default `true`)

   * `created_at` & `updated_at`: `TIMESTAMP WITH TIME ZONE`

2. **`categories`** (Kategori & Sub-Menu Bertingkat)

   * Mendukung hierarki hingga 3 tingkat melalui kolom `parent_id` (misal: `Islamic Studies` -> `Al-Qur'an` & `Kajian Turats`).

   * `id`: `UUID` (PK)

   * `name`: `VARCHAR(100)` (NOT NULL)

   * `slug`: `VARCHAR(120)` (NOT NULL, UNIQUE)

   * `module`: `category_module` (NOT NULL)

   * `parent_id`: `UUID` (FK ke `categories.id`, `ON DELETE SET NULL`, Nullable)

   * `sort_order`: `INTEGER` (NOT NULL, Default `0`)

   * **Index:** `idx_categories_module_parent` pada `(module, parent_id)`.

3. **`tags`** (Tag Topik Publikasi)

   * `id`: `UUID` (PK)

   * `name`: `VARCHAR(80)` (NOT NULL)

   * `slug`: `VARCHAR(100)` (NOT NULL, UNIQUE)

4. **`articles`** (Esai, Berita Keilmuan & Kajian Naskah)

   * `id`: `UUID` (PK)

   * `type`: `article_type` (NOT NULL — membedakan rute `/esai` dan `/artikel`)

   * `title`: `VARCHAR(255)` (NOT NULL)

   * `slug`: `VARCHAR(280)` (NOT NULL, UNIQUE)

   * `excerpt`: `TEXT` (NOT NULL — ringkasan untuk kartu & meta description SEO)

   * `content`: `TEXT` (NOT NULL — HTML tersanitasi atau struktur JSON Rich Text)

   * `cover_image_url`: `TEXT` (Nullable)

   * `author_id`: `UUID` (FK ke `users.id`, `ON DELETE RESTRICT`, NOT NULL)

   * `guest_author_name`: `VARCHAR(150)` (Nullable — diisi jika naskah berasal dari kontributor eksternal via email)

   * `guest_author_affiliation`: `VARCHAR(150)` (Nullable)

   * `category_id`: `UUID` (FK ke `categories.id`, `ON DELETE RESTRICT`, NOT NULL)

   * `event_date`: `DATE` (Nullable — khusus berita keilmuan aktual)

   * `event_location`: `VARCHAR(150)` (Nullable — khusus berita keilmuan aktual)

   * `abstract`: `TEXT` (Nullable — khusus kajian naskah/akademik)

   * `references_text`: `TEXT` (Nullable — daftar pustaka/referensi kajian)

   * `pdf_url`: `TEXT` (Nullable — tautan unduh dokumen PDF kajian dari Object Storage)

   * `reading_time_minutes`: `INTEGER` (NOT NULL, Default `3`)

   * `is_headline`: `BOOLEAN` (NOT NULL, Default `false` — tampil di Hero Slider Beranda)

   * `is_editors_pick`: `BOOLEAN` (NOT NULL, Default `false` — tampil di Pilihan Redaksi)

   * `status`: `publish_status` (NOT NULL, Default `'draft'`)

   * `published_at`: `TIMESTAMP WITH TIME ZONE` (Nullable)

   * `created_at` & `updated_at`: `TIMESTAMP WITH TIME ZONE`

   * **Indexes:**

     * `idx_articles_type_status_published` pada `(type, status, published_at DESC)`

     * `idx_articles_category_id` pada `(category_id)`

     * `idx_articles_headline` pada `(is_headline, status)`

5. **`article_tags`** (Relasi Many-to-Many Artikel & Tag)

   * `article_id`: `UUID` (FK ke `articles.id`, `ON DELETE CASCADE`)

   * `tag_id`: `UUID` (FK ke `tags.id`, `ON DELETE CASCADE`)

   * **Primary Key:** `(article_id, tag_id)`

6. **`programs`** (Katalog Kelas & Kelas Intensif — Online/Offline)

   * `id`: `UUID` (PK)

   * `group_type`: `program_group` (NOT NULL — `'katalog_kelas'` atau `'kelas_intensif'`)

   * `category_id`: `UUID` (FK ke `categories.id`, `ON DELETE RESTRICT`, NOT NULL)

   * `title`: `VARCHAR(220)` (NOT NULL)

   * `slug`: `VARCHAR(250)` (NOT NULL, UNIQUE)

   * `summary`: `TEXT` (NOT NULL)

   * `description`: `TEXT` (NOT NULL)

   * `syllabus`: `TEXT` (Nullable — rincian materi/pertemuan)

   * `instructor_name`: `VARCHAR(150)` (NOT NULL)

   * `instructor_title`: `VARCHAR(180)` (Nullable)

   * `delivery_mode`: `delivery_mode` (NOT NULL — `'online'`, `'offline'`, atau `'hybrid'`)

   * `offline_location`: `VARCHAR(255)` (Nullable — wajib diisi jika `delivery_mode` bernilai `'offline'` atau `'hybrid'`)

   * `schedule_info`: `VARCHAR(200)` (NOT NULL — misal: `"Setiap Sabtu, 09.00–11.00 WIB"`)

   * `price`: `INTEGER` (NOT NULL, Default `0`)

   * `discount_price`: `INTEGER` (Nullable)

   * `badge_label`: `VARCHAR(50)` (Nullable — misal: `"Promo"`, `"Best Seller"`, `"Kuota Terbatas"`)

   * `poster_url`: `TEXT` (Nullable)

   * `registration_status`: `registration_status` (NOT NULL, Default `'open'`)

   * `is_featured`: `BOOLEAN` (NOT NULL, Default `false` — tampil di Beranda)

   * `created_at` & `updated_at`: `TIMESTAMP WITH TIME ZONE`

   * **Indexes:**

     * `idx_programs_group_mode_status` pada `(group_type, delivery_mode, registration_status)`

     * `idx_programs_category_id` pada `(category_id)`

7. **`inquiries`** (Log Pendaftar Kelas & Pengajuan Proofreading)

   * `id`: `UUID` (PK)

   * `inquiry_type`: `inquiry_type` (NOT NULL — `'program'` atau `'proofreading'`)

   * `program_id`: `UUID` (FK ke `programs.id`, `ON DELETE SET NULL`, Nullable)

   * `full_name`: `VARCHAR(150)` (NOT NULL)

   * `whatsapp_number`: `VARCHAR(30)` (NOT NULL)

   * `email`: `VARCHAR(150)` (Nullable)

   * `selected_mode`: `VARCHAR(30)` (Nullable — `'online'` atau `'offline'`)

   * `document_type`: `VARCHAR(100)` (Nullable — khusus proofreading, misal: `'Skripsi'`, `'Tesis'`, `'Artikel Jurnal'`)

   * `estimated_volume`: `VARCHAR(80)` (Nullable — jumlah halaman/kata untuk proofreading)

   * `notes`: `TEXT` (Nullable)

   * `status`: `inquiry_status` (NOT NULL, Default `'baru'`)

   * `created_at`: `TIMESTAMP WITH TIME ZONE`

   * **Index:** `idx_inquiries_status_created` pada `(status, created_at DESC)`.

8. **`ad_slots`** (Manajemen Banner Iklan Terkendali)

   * `id`: `UUID` (PK)

   * `title`: `VARCHAR(150)` (NOT NULL)

   * `placement`: `ad_placement` (NOT NULL)

   * `image_desktop_url`: `TEXT` (NOT NULL)

   * `image_mobile_url`: `TEXT` (Nullable)

   * `target_url`: `TEXT` (NOT NULL)

   * `start_date`: `TIMESTAMP WITH TIME ZONE` (NOT NULL)

   * `end_date`: `TIMESTAMP WITH TIME ZONE` (NOT NULL)

   * `is_active`: `BOOLEAN` (NOT NULL, Default `true`)

   * `created_at`: `TIMESTAMP WITH TIME ZONE`

9. **`site_settings`** (Pengaturan Global, Proofreading & Halaman Statis)

   * `key`: `VARCHAR(100)` (Primary Key — misal: `'general'`, `'proofreading_page'`, `'about_page'`, `'contact_page'`, `'help_page'`, `'announcement_bar'`)

   * `value`: `JSONB` (NOT NULL)

   * `updated_at`: `TIMESTAMP WITH TIME ZONE`

## 3. Implementasi Skema Drizzle ORM (`src/db/schema.ts`)

```
import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  text,
  boolean,
  integer,
  date,
  timestamp,
  jsonb,
  primaryKey,
  index,
  AnyPgColumn,
} from 'drizzle-orm/pg-core';

// Enums
export const userRoleEnum = pgEnum('user_role', ['developer', 'super_admin', 'redaktur']);
export const categoryModuleEnum = pgEnum('category_module', ['publikasi', 'katalog_kelas', 'kelas_intensif']);
export const articleTypeEnum = pgEnum('article_type', ['esai', 'artikel']);
export const publishStatusEnum = pgEnum('publish_status', ['draft', 'review', 'published']);
export const programGroupEnum = pgEnum('program_group', ['katalog_kelas', 'kelas_intensif']);
export const deliveryModeEnum = pgEnum('delivery_mode', ['online', 'offline', 'hybrid']);
export const registrationStatusEnum = pgEnum('registration_status', ['open', 'limited', 'closed']);
export const inquiryTypeEnum = pgEnum('inquiry_type', ['program', 'proofreading']);
export const inquiryStatusEnum = pgEnum('inquiry_status', ['baru', 'dihubungi', 'terkonfirmasi', 'batal']);
export const adPlacementEnum = pgEnum('ad_placement', ['home_middle', 'article_sidebar', 'article_bottom']);

// 1. Users
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 120 }).notNull(),
  email: varchar('email', { length: 150 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: userRoleEnum('role').default('redaktur').notNull(),
  bio: text('bio'),
  avatarUrl: text('avatar_url'),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// 2. Categories (Self-referencing untuk sub-menu multi-level)
export const categories = pgTable(
  'categories',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 100 }).notNull(),
    slug: varchar('slug', { length: 120 }).notNull().unique(),
    module: categoryModuleEnum('module').notNull(),
    parentId: uuid('parent_id').references((): AnyPgColumn => categories.id, { onDelete: 'set null' }),
    sortOrder: integer('sort_order').default(0).notNull(),
  },
  (table) => [index('idx_categories_module_parent').on(table.module, table.parentId)]
);

// 3. Tags
export const tags = pgTable('tags', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 80 }).notNull(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
});

// 4. Articles (Esai, Berita & Kajian Naskah)
export const articles = pgTable(
  'articles',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    type: articleTypeEnum('type').notNull(),
    title: varchar('title', { length: 255 }).notNull(),
    slug: varchar('slug', { length: 280 }).notNull().unique(),
    excerpt: text('excerpt').notNull(),
    content: text('content').notNull(),
    coverImageUrl: text('cover_image_url'),
    authorId: uuid('author_id')
      .references(() => users.id, { onDelete: 'restrict' })
      .notNull(),
    guestAuthorName: varchar('guest_author_name', { length: 150 }),
    guestAuthorAffiliation: varchar('guest_author_affiliation', { length: 150 }),
    categoryId: uuid('category_id')
      .references(() => categories.id, { onDelete: 'restrict' })
      .notNull(),
    eventDate: date('event_date'),
    eventLocation: varchar('event_location', { length: 150 }),
    abstract: text('abstract'),
    referencesText: text('references_text'),
    pdfUrl: text('pdf_url'),
    readingTimeMinutes: integer('reading_time_minutes').default(3).notNull(),
    isHeadline: boolean('is_headline').default(false).notNull(),
    isEditorsPick: boolean('is_editors_pick').default(false).notNull(),
    status: publishStatusEnum('status').default('draft').notNull(),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('idx_articles_type_status_published').on(table.type, table.status, table.publishedAt),
    index('idx_articles_category_id').on(table.categoryId),
    index('idx_articles_headline').on(table.isHeadline, table.status),
  ]
);

// 5. Article Tags (Pivot)
export const articleTags = pgTable(
  'article_tags',
  {
    articleId: uuid('article_id')
      .references(() => articles.id, { onDelete: 'cascade' })
      .notNull(),
    tagId: uuid('tag_id')
      .references(() => tags.id, { onDelete: 'cascade' })
      .notNull(),
  },
  (table) => [primaryKey({ columns: [table.articleId, table.tagId] })]
);

// 6. Programs (Katalog Kelas & Kelas Intensif)
export const programs = pgTable(
  'programs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    groupType: programGroupEnum('group_type').notNull(),
    categoryId: uuid('category_id')
      .references(() => categories.id, { onDelete: 'restrict' })
      .notNull(),
    title: varchar('title', { length: 220 }).notNull(),
    slug: varchar('slug', { length: 250 }).notNull().unique(),
    summary: text('summary').notNull(),
    description: text('description').notNull(),
    syllabus: text('syllabus'),
    instructorName: varchar('instructor_name', { length: 150 }).notNull(),
    instructorTitle: varchar('instructor_title', { length: 180 }),
    deliveryMode: deliveryModeEnum('delivery_mode').notNull(),
    offlineLocation: varchar('offline_location', { length: 255 }),
    scheduleInfo: varchar('schedule_info', { length: 200 }).notNull(),
    price: integer('price').default(0).notNull(),
    discountPrice: integer('discount_price'),
    badgeLabel: varchar('badge_label', { length: 50 }),
    posterUrl: text('poster_url'),
    registrationStatus: registrationStatusEnum('registration_status').default('open').notNull(),
    isFeatured: boolean('is_featured').default(false).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('idx_programs_group_mode_status').on(table.groupType, table.deliveryMode, table.registrationStatus),
    index('idx_programs_category_id').on(table.categoryId),
  ]
);

// 7. Inquiries (Pendaftaran Kelas & Proofreading)
export const inquiries = pgTable(
  'inquiries',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    inquiryType: inquiryTypeEnum('inquiry_type').notNull(),
    programId: uuid('program_id').references(() => programs.id, { onDelete: 'set null' }),
    fullName: varchar('full_name', { length: 150 }).notNull(),
    whatsappNumber: varchar('whatsapp_number', { length: 30 }).notNull(),
    email: varchar('email', { length: 150 }),
    selectedMode: varchar('selected_mode', { length: 30 }),
    documentType: varchar('document_type', { length: 100 }),
    estimatedVolume: varchar('estimated_volume', { length: 80 }),
    notes: text('notes'),
    status: inquiryStatusEnum('status').default('baru').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('idx_inquiries_status_created').on(table.status, table.createdAt)]
);

// 8. Ad Slots (Banner Iklan Terkendali)
export const adSlots = pgTable('ad_slots', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: varchar('title', { length: 150 }).notNull(),
  placement: adPlacementEnum('placement').notNull(),
  imageDesktopUrl: text('image_desktop_url').notNull(),
  imageMobileUrl: text('image_mobile_url'),
  targetUrl: text('target_url').notNull(),
  startDate: timestamp('start_date', { withTimezone: true }).notNull(),
  endDate: timestamp('end_date', { withTimezone: true }).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// 9. Site Settings (Halaman Statis & Pengaturan Global)
export const siteSettings = pgTable('site_settings', {
  key: varchar('key', { length: 100 }).primaryKey(),
  value: jsonb('value').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

```

## 4. Data Awal (Seed Data Kategori Navigasi)

Saat inisialisasi database (`AFSA-101`), tabel `categories` perlu diisi dengan struktur kategori berikut agar langsung sinkron dengan menu navigasi utama:

1. **Modul `katalog_kelas`:**

   * `Bahasa Arab` (`bahasa-arab`)

   * `Islamic Studies` (`islamic-studies`) -> *Parent*

     * `Al-Qur'an` (`al-quran`, `parent_id`: ID `Islamic Studies`)

     * `Kajian Turats` (`kajian-turats`, `parent_id`: ID `Islamic Studies`)

   * `Pendampingan Tugas Akhir (Skripsi dan Tesis)` (`pendampingan-tugas-akhir`)

   * `Pendampingan Riset Artikel` (`pendampingan-riset-artikel`)

2. **Modul `kelas_intensif`:**

   * `Kelas Penelitian Kuantitatif` (`penelitian-kuantitatif`)

   * `Kelas Penelitian Kualitatif` (`penelitian-kualitatif`)

   * `Kelas Privat` (`kelas-privat`)

   * `Kelas Kelompok` (`kelas-kelompok`)

3. **Modul `publikasi`:**

   * Kategori awal yang dapat dikembangkan redaksi, misalnya: `Kajian Naskah`, `Studi Bahasa`, `Berita Keilmuan`, `Pemikiran Islam`.