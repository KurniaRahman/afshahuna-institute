import { and, desc, eq, ilike, or } from 'drizzle-orm';
import { db } from '@/db';
import { articles, articleTags, categories, tags, users } from '@/db/schema';

export type ArticleType = 'esai' | 'artikel';
export type PublishStatus = 'draft' | 'review' | 'published';

export interface AdminArticleListItem {
  id: string;
  type: ArticleType;
  title: string;
  slug: string;
  status: PublishStatus;
  categoryName: string;
  authorName: string;
  guestAuthorName: string | null;
  isHeadline: boolean;
  isEditorsPick: boolean;
  hasPdf: boolean;
  publishedAt: string | null;
  updatedAt: string;
}

export interface AdminArticleDetail {
  id: string;
  type: ArticleType;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImageUrl: string;
  authorId: string;
  guestAuthorName: string;
  guestAuthorAffiliation: string;
  categoryId: string;
  eventDate: string;
  eventLocation: string;
  abstract: string;
  referencesText: string;
  pdfUrl: string;
  readingTimeMinutes: number;
  isHeadline: boolean;
  isEditorsPick: boolean;
  status: PublishStatus;
  tagIds: string[];
}

export async function getAdminArticles(filters?: {
  type?: ArticleType;
  status?: PublishStatus;
  q?: string;
}): Promise<AdminArticleListItem[]> {
  if (!db) return [];

  try {
    const conditions = [];
    if (filters?.type) conditions.push(eq(articles.type, filters.type));
    if (filters?.status) conditions.push(eq(articles.status, filters.status));
    if (filters?.q?.trim()) {
      const pattern = `%${filters.q.trim()}%`;
      conditions.push(or(ilike(articles.title, pattern), ilike(articles.excerpt, pattern)));
    }

    const rows = await db
      .select({
        id: articles.id,
        type: articles.type,
        title: articles.title,
        slug: articles.slug,
        status: articles.status,
        categoryName: categories.name,
        authorName: users.name,
        guestAuthorName: articles.guestAuthorName,
        isHeadline: articles.isHeadline,
        isEditorsPick: articles.isEditorsPick,
        pdfUrl: articles.pdfUrl,
        publishedAt: articles.publishedAt,
        updatedAt: articles.updatedAt,
      })
      .from(articles)
      .innerJoin(categories, eq(articles.categoryId, categories.id))
      .innerJoin(users, eq(articles.authorId, users.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(articles.updatedAt));

    return rows.map((row) => ({
      id: row.id,
      type: row.type,
      title: row.title,
      slug: row.slug,
      status: row.status,
      categoryName: row.categoryName,
      authorName: row.authorName,
      guestAuthorName: row.guestAuthorName,
      isHeadline: row.isHeadline,
      isEditorsPick: row.isEditorsPick,
      hasPdf: Boolean(row.pdfUrl),
      publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
      updatedAt: row.updatedAt.toISOString(),
    }));
  } catch {
    return [];
  }
}

export async function getAdminArticleById(id: string): Promise<AdminArticleDetail | null> {
  if (!db) return null;

  try {
    const [row] = await db.select().from(articles).where(eq(articles.id, id)).limit(1);
    if (!row) return null;

    const linkedTags = await db
      .select({ tagId: articleTags.tagId })
      .from(articleTags)
      .where(eq(articleTags.articleId, id));

    return {
      id: row.id,
      type: row.type,
      title: row.title,
      slug: row.slug,
      excerpt: row.excerpt,
      content: row.content,
      coverImageUrl: row.coverImageUrl ?? '',
      authorId: row.authorId,
      guestAuthorName: row.guestAuthorName ?? '',
      guestAuthorAffiliation: row.guestAuthorAffiliation ?? '',
      categoryId: row.categoryId,
      eventDate: row.eventDate ?? '',
      eventLocation: row.eventLocation ?? '',
      abstract: row.abstract ?? '',
      referencesText: row.referencesText ?? '',
      pdfUrl: row.pdfUrl ?? '',
      readingTimeMinutes: row.readingTimeMinutes,
      isHeadline: row.isHeadline,
      isEditorsPick: row.isEditorsPick,
      status: row.status,
      tagIds: linkedTags.map((t) => t.tagId),
    };
  } catch (err) {
    console.error('[publications] getAdminArticleById gagal:', err);
    return null;
  }
}

export async function getPublicationFormOptions() {
  if (!db) {
    return { categories: [], tags: [], authors: [] };
  }

  try {
    const [pubCategories, allTags, internalAuthors] = await Promise.all([
      db
        .select({
          id: categories.id,
          name: categories.name,
          slug: categories.slug,
          parentId: categories.parentId,
        })
        .from(categories)
        .where(eq(categories.module, 'publikasi')),
      db.select({ id: tags.id, name: tags.name, slug: tags.slug }).from(tags),
      db
        .select({ id: users.id, name: users.name, role: users.role })
        .from(users)
        .where(eq(users.isActive, true)),
    ]);

    return {
      categories: pubCategories,
      tags: allTags,
      authors: internalAuthors,
    };
  } catch {
    return { categories: [], tags: [], authors: [] };
  }
}
