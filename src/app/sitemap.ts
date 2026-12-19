import type { MetadataRoute } from 'next';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { articles, programs } from '@/db/schema';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/katalog-kelas`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/kelas-intensif`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/proofreading`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/esai`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/artikel`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/tentang`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/kontak`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/bantuan`, changeFrequency: 'monthly', priority: 0.6 },
  ];

  if (!db) {
    return staticRoutes;
  }

  try {
    const [publishedArticles, allPrograms] = await Promise.all([
      db
        .select({
          type: articles.type,
          slug: articles.slug,
          updatedAt: articles.updatedAt,
        })
        .from(articles)
        .where(eq(articles.status, 'published')),
      db
        .select({
          slug: programs.slug,
          updatedAt: programs.updatedAt,
        })
        .from(programs),
    ]);

    const articleRoutes: MetadataRoute.Sitemap = publishedArticles.map((item) => ({
      url: `${baseUrl}/${item.type === 'esai' ? 'esai' : 'artikel'}/${item.slug}`,
      lastModified: item.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

    const programRoutes: MetadataRoute.Sitemap = allPrograms.map((prog) => ({
      url: `${baseUrl}/program/${prog.slug}`,
      lastModified: prog.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.85,
    }));

    return [...staticRoutes, ...articleRoutes, ...programRoutes];
  } catch {
    return staticRoutes;
  }
}
