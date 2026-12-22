import { and, desc, eq, gte, ilike, inArray, lte, ne, or, sql } from 'drizzle-orm';
import { db } from '@/db';
import {
  adSlots,
  articles,
  articleTags,
  categories,
  programs,
  tags,
  users,
} from '@/db/schema';
import type { ActiveAdSlot, PublicProgramSummary } from '@/lib/data/site';
import type { ArticleType } from '@/lib/data/publications';

export interface PublicArticleCardItem {
  id: string;
  type: ArticleType;
  title: string;
  slug: string;
  excerpt: string;
  coverImageUrl: string | null;
  readingTimeMinutes: number;
  publishedAt: string;
  categoryName: string;
  categorySlug: string;
  authorDisplayName: string;
  isGuestAuthor: boolean;
  hasPdf: boolean;
}

export interface PublicationIndexResult {
  items: PublicArticleCardItem[];
  totalCount: number;
  page: number;
  totalPages: number;
  filterOptions: {
    categories: Array<{ id: string; name: string; slug: string }>;
    tags: Array<{ id: string; name: string; slug: string }>;
    authors: string[];
  };
}

export interface PublicArticleDetail {
  id: string;
  type: ArticleType;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImageUrl: string | null;
  categoryName: string;
  categorySlug: string;
  authorName: string;
  authorBio: string | null;
  guestAuthorName: string | null;
  guestAuthorAffiliation: string | null;
  eventDate: string | null;
  eventLocation: string | null;
  abstract: string | null;
  referencesText: string | null;
  pdfUrl: string | null;
  readingTimeMinutes: number;
  publishedAt: string;
  tags: Array<{ id: string; name: string; slug: string }>;
  popularArticles: Array<{
    id: string;
    type: ArticleType;
    title: string;
    slug: string;
    categoryName: string;
    readingTimeMinutes: number;
    publishedAt: string;
  }>;
  recommendedProgram: PublicProgramSummary | null;
  sidebarAd: ActiveAdSlot | null;
  bottomAd: ActiveAdSlot | null;
}

export async function getPublishedArticlesIndex(params: {
  type: ArticleType;
  q?: string;
  kategori?: string;
  tag?: string;
  penulis?: string;
  page?: number;
  pageSize?: number;
}): Promise<PublicationIndexResult> {
  const pageSize = params.pageSize ?? 9;
  const page = Math.max(1, params.page ?? 1);

  if (!db) {
    return {
      items: [],
      totalCount: 0,
      page,
      totalPages: 1,
      filterOptions: { categories: [], tags: [], authors: [] },
    };
  }

  try {
    const conditions = [eq(articles.type, params.type), eq(articles.status, 'published')];

    if (params.q?.trim()) {
      const pattern = `%${params.q.trim()}%`;
      conditions.push(or(ilike(articles.title, pattern), ilike(articles.excerpt, pattern))!);
    }

    if (params.kategori?.trim()) {
      const [targetCat] = await db
        .select({ id: categories.id })
        .from(categories)
        .where(eq(categories.slug, params.kategori.trim()))
        .limit(1);

      if (targetCat) {
        const childCats = await db
          .select({ id: categories.id })
          .from(categories)
          .where(eq(categories.parentId, targetCat.id));
        const catIds = [targetCat.id, ...childCats.map((c) => c.id)];
        conditions.push(inArray(articles.categoryId, catIds));
      } else {
        conditions.push(sql`1 = 0`);
      }
    }

    if (params.tag?.trim()) {
      const [targetTag] = await db
        .select({ id: tags.id })
        .from(tags)
        .where(eq(tags.slug, params.tag.trim()))
        .limit(1);

      if (targetTag) {
        const taggedRows = await db
          .select({ articleId: articleTags.articleId })
          .from(articleTags)
          .where(eq(articleTags.tagId, targetTag.id));
        const articleIds = taggedRows.map((r) => r.articleId);
        if (articleIds.length > 0) {
          conditions.push(inArray(articles.id, articleIds));
        } else {
          conditions.push(sql`1 = 0`);
        }
      } else {
        conditions.push(sql`1 = 0`);
      }
    }

    if (params.penulis?.trim()) {
      const authorQuery = params.penulis.trim();
      conditions.push(
        or(
          ilike(articles.guestAuthorName, `%${authorQuery}%`),
          and(sql`${articles.guestAuthorName} IS NULL`, ilike(users.name, `%${authorQuery}%`))
        )!
      );
    }

    const whereClause = and(...conditions);

    const [countRows, rows, pubCategories, allTags, authorRows] = await Promise.all([
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(articles)
        .innerJoin(users, eq(articles.authorId, users.id))
        .where(whereClause),

      db
        .select({
          id: articles.id,
          type: articles.type,
          title: articles.title,
          slug: articles.slug,
          excerpt: articles.excerpt,
          coverImageUrl: articles.coverImageUrl,
          readingTimeMinutes: articles.readingTimeMinutes,
          publishedAt: articles.publishedAt,
          createdAt: articles.createdAt,
          guestAuthorName: articles.guestAuthorName,
          pdfUrl: articles.pdfUrl,
          categoryName: categories.name,
          categorySlug: categories.slug,
          authorName: users.name,
        })
        .from(articles)
        .innerJoin(categories, eq(articles.categoryId, categories.id))
        .innerJoin(users, eq(articles.authorId, users.id))
        .where(whereClause)
        .orderBy(desc(articles.publishedAt), desc(articles.createdAt))
        .limit(pageSize)
        .offset((page - 1) * pageSize),

      db
        .select({ id: categories.id, name: categories.name, slug: categories.slug })
        .from(categories)
        .where(eq(categories.module, 'publikasi')),

      db.select({ id: tags.id, name: tags.name, slug: tags.slug }).from(tags),

      db
        .select({
          guestAuthorName: articles.guestAuthorName,
          authorName: users.name,
        })
        .from(articles)
        .innerJoin(users, eq(articles.authorId, users.id))
        .where(and(eq(articles.type, params.type), eq(articles.status, 'published'))),
    ]);

    const totalCount = countRows[0]?.count ?? 0;
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
    const uniqueAuthors = Array.from(
      new Set(authorRows.map((a) => a.guestAuthorName || a.authorName))
    ).sort((a, b) => a.localeCompare(b));

    return {
      items: rows.map((row) => ({
        id: row.id,
        type: row.type,
        title: row.title,
        slug: row.slug,
        excerpt: row.excerpt,
        coverImageUrl: row.coverImageUrl,
        readingTimeMinutes: row.readingTimeMinutes,
        publishedAt: (row.publishedAt ?? row.createdAt).toISOString(),
        categoryName: row.categoryName,
        categorySlug: row.categorySlug,
        authorDisplayName: row.guestAuthorName || row.authorName,
        isGuestAuthor: Boolean(row.guestAuthorName),
        hasPdf: Boolean(row.pdfUrl),
      })),
      totalCount,
      page,
      totalPages,
      filterOptions: {
        categories: pubCategories,
        tags: allTags,
        authors: uniqueAuthors,
      },
    };
  } catch {
    return {
      items: [],
      totalCount: 0,
      page,
      totalPages: 1,
      filterOptions: { categories: [], tags: [], authors: [] },
    };
  }
}

export async function getPublishedArticleDetail(
  type: ArticleType,
  slug: string
): Promise<PublicArticleDetail | null> {
  if (!db) return null;

  try {
    const [row] = await db
      .select({
        id: articles.id,
        type: articles.type,
        title: articles.title,
        slug: articles.slug,
        excerpt: articles.excerpt,
        content: articles.content,
        coverImageUrl: articles.coverImageUrl,
        guestAuthorName: articles.guestAuthorName,
        guestAuthorAffiliation: articles.guestAuthorAffiliation,
        eventDate: articles.eventDate,
        eventLocation: articles.eventLocation,
        abstract: articles.abstract,
        referencesText: articles.referencesText,
        pdfUrl: articles.pdfUrl,
        readingTimeMinutes: articles.readingTimeMinutes,
        publishedAt: articles.publishedAt,
        createdAt: articles.createdAt,
        categoryName: categories.name,
        categorySlug: categories.slug,
        authorName: users.name,
        authorBio: users.bio,
      })
      .from(articles)
      .innerJoin(categories, eq(articles.categoryId, categories.id))
      .innerJoin(users, eq(articles.authorId, users.id))
      .where(and(eq(articles.type, type), eq(articles.slug, slug), eq(articles.status, 'published')))
      .limit(1);

    if (!row) return null;

    const now = new Date();

    const [tagRows, popularRows, programRows, sidebarAdRows, bottomAdRows] = await Promise.all([
      db
        .select({ id: tags.id, name: tags.name, slug: tags.slug })
        .from(articleTags)
        .innerJoin(tags, eq(articleTags.tagId, tags.id))
        .where(eq(articleTags.articleId, row.id)),

      db
        .select({
          id: articles.id,
          type: articles.type,
          title: articles.title,
          slug: articles.slug,
          categoryName: categories.name,
          readingTimeMinutes: articles.readingTimeMinutes,
          publishedAt: articles.publishedAt,
          createdAt: articles.createdAt,
        })
        .from(articles)
        .innerJoin(categories, eq(articles.categoryId, categories.id))
        .where(and(eq(articles.status, 'published'), ne(articles.id, row.id)))
        .orderBy(desc(articles.isEditorsPick), desc(articles.publishedAt))
        .limit(4),

      db
        .select({
          id: programs.id,
          groupType: programs.groupType,
          title: programs.title,
          slug: programs.slug,
          summary: programs.summary,
          instructorName: programs.instructorName,
          deliveryMode: programs.deliveryMode,
          offlineLocation: programs.offlineLocation,
          scheduleInfo: programs.scheduleInfo,
          price: programs.price,
          discountPrice: programs.discountPrice,
          badgeLabel: programs.badgeLabel,
          posterUrl: programs.posterUrl,
          registrationStatus: programs.registrationStatus,
          categoryName: categories.name,
        })
        .from(programs)
        .innerJoin(categories, eq(programs.categoryId, categories.id))
        .where(ne(programs.registrationStatus, 'closed'))
        .orderBy(desc(programs.isFeatured), desc(programs.createdAt))
        .limit(1),

      db
        .select({
          id: adSlots.id,
          title: adSlots.title,
          imageDesktopUrl: adSlots.imageDesktopUrl,
          imageMobileUrl: adSlots.imageMobileUrl,
          targetUrl: adSlots.targetUrl,
        })
        .from(adSlots)
        .where(
          and(
            eq(adSlots.placement, 'article_sidebar'),
            eq(adSlots.isActive, true),
            lte(adSlots.startDate, now),
            gte(adSlots.endDate, now)
          )
        )
        .limit(1),

      db
        .select({
          id: adSlots.id,
          title: adSlots.title,
          imageDesktopUrl: adSlots.imageDesktopUrl,
          imageMobileUrl: adSlots.imageMobileUrl,
          targetUrl: adSlots.targetUrl,
        })
        .from(adSlots)
        .where(
          and(
            eq(adSlots.placement, 'article_bottom'),
            eq(adSlots.isActive, true),
            lte(adSlots.startDate, now),
            gte(adSlots.endDate, now)
          )
        )
        .limit(1),
    ]);

    return {
      id: row.id,
      type: row.type,
      title: row.title,
      slug: row.slug,
      excerpt: row.excerpt,
      content: row.content,
      coverImageUrl: row.coverImageUrl,
      categoryName: row.categoryName,
      categorySlug: row.categorySlug,
      authorName: row.authorName,
      authorBio: row.authorBio,
      guestAuthorName: row.guestAuthorName,
      guestAuthorAffiliation: row.guestAuthorAffiliation,
      eventDate: row.eventDate,
      eventLocation: row.eventLocation,
      abstract: row.abstract,
      referencesText: row.referencesText,
      pdfUrl: row.pdfUrl,
      readingTimeMinutes: row.readingTimeMinutes,
      publishedAt: (row.publishedAt ?? row.createdAt).toISOString(),
      tags: tagRows,
      popularArticles: popularRows.map((p) => ({
        id: p.id,
        type: p.type,
        title: p.title,
        slug: p.slug,
        categoryName: p.categoryName,
        readingTimeMinutes: p.readingTimeMinutes,
        publishedAt: (p.publishedAt ?? p.createdAt).toISOString(),
      })),
      recommendedProgram: programRows[0] ?? null,
      sidebarAd: sidebarAdRows[0] ?? null,
      bottomAd: bottomAdRows[0] ?? null,
    };
  } catch {
    return null;
  }
}
