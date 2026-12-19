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
import { relations } from 'drizzle-orm';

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

// 2. Categories (Self-referencing untuk sub-menu multi-level hingga 3 tingkat)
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

// 4. Articles (Esai, Berita Keilmuan & Kajian Naskah)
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

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  articles: many(articles),
}));

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  parent: one(categories, {
    fields: [categories.parentId],
    references: [categories.id],
    relationName: 'category_hierarchy',
  }),
  children: many(categories, {
    relationName: 'category_hierarchy',
  }),
  articles: many(articles),
  programs: many(programs),
}));

export const articlesRelations = relations(articles, ({ one, many }) => ({
  author: one(users, {
    fields: [articles.authorId],
    references: [users.id],
  }),
  category: one(categories, {
    fields: [articles.categoryId],
    references: [categories.id],
  }),
  articleTags: many(articleTags),
}));

export const tagsRelations = relations(tags, ({ many }) => ({
  articleTags: many(articleTags),
}));

export const articleTagsRelations = relations(articleTags, ({ one }) => ({
  article: one(articles, {
    fields: [articleTags.articleId],
    references: [articles.id],
  }),
  tag: one(tags, {
    fields: [articleTags.tagId],
    references: [tags.id],
  }),
}));

export const programsRelations = relations(programs, ({ one, many }) => ({
  category: one(categories, {
    fields: [programs.categoryId],
    references: [categories.id],
  }),
  inquiries: many(inquiries),
}));

export const inquiriesRelations = relations(inquiries, ({ one }) => ({
  program: one(programs, {
    fields: [inquiries.programId],
    references: [programs.id],
  }),
}));
