import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PublicationDetailView } from '@/components/publications/PublicationDetailView';
import { getPublishedArticleDetail } from '@/lib/data/public-articles';

export const revalidate = 120;

interface ArtikelDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ArtikelDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticleDetail('artikel', slug);
  if (!article) {
    return { title: 'Artikel Tidak Ditemukan' };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const url = `${siteUrl}/artikel/${article.slug}`;

  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: url },
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: 'article',
      url,
      publishedTime: article.publishedAt,
      authors: [article.guestAuthorName || article.authorName],
      images: article.coverImageUrl ? [{ url: article.coverImageUrl }] : undefined,
    },
  };
}

export default async function ArtikelDetailPage({ params }: ArtikelDetailPageProps) {
  const { slug } = await params;
  const article = await getPublishedArticleDetail('artikel', slug);
  if (!article) {
    notFound();
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  return <PublicationDetailView article={article} siteUrl={siteUrl} />;
}
