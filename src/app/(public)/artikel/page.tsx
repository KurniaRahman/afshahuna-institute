import type { Metadata } from 'next';
import { PublicationIndexView } from '@/components/publications/PublicationIndexView';
import { getPublishedArticlesIndex } from '@/lib/data/public-articles';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Artikel, Berita Keilmuan & Kajian Naskah',
  description:
    'Artikel kajian manuskrip turats, studi bahasa Arab, serta laporan berita keilmuan Afshahuna Institute lengkap dengan unduhan PDF.',
};

interface ArtikelIndexPageProps {
  searchParams: Promise<{
    q?: string;
    kategori?: string;
    tag?: string;
    penulis?: string;
    page?: string;
  }>;
}

export default async function ArtikelIndexPage({ searchParams }: ArtikelIndexPageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page || '1') || 1);

  const data = await getPublishedArticlesIndex({
    type: 'artikel',
    q: params.q,
    kategori: params.kategori,
    tag: params.tag,
    penulis: params.penulis,
    page,
    pageSize: 9,
  });

  return (
    <PublicationIndexView
      type="artikel"
      basePath="/artikel"
      heading="Artikel & Kajian Naskah"
      subtitle="Kajian filologi naskah klasik berlampiran PDF, telaah kebahasaan, serta berita kegiatan ilmiah Afshahuna Institute."
      data={data}
      currentFilters={{
        q: params.q,
        kategori: params.kategori,
        tag: params.tag,
        penulis: params.penulis,
      }}
    />
  );
}
