import type { Metadata } from 'next';
import { PublicationIndexView } from '@/components/publications/PublicationIndexView';
import { getPublishedArticlesIndex } from '@/lib/data/public-articles';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Esai Keilmuan & Kebahasaan',
  description:
    'Kumpulan esai intelektual, refleksi bahasa Arab, filologi naskah, dan pemikiran keislaman Afshahuna Institute.',
};

interface EsaiIndexPageProps {
  searchParams: Promise<{
    q?: string;
    kategori?: string;
    tag?: string;
    penulis?: string;
    page?: string;
  }>;
}

export default async function EsaiIndexPage({ searchParams }: EsaiIndexPageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page || '1') || 1);

  const data = await getPublishedArticlesIndex({
    type: 'esai',
    q: params.q,
    kategori: params.kategori,
    tag: params.tag,
    penulis: params.penulis,
    page,
    pageSize: 9,
  });

  return (
    <PublicationIndexView
      type="esai"
      basePath="/esai"
      heading="Esai Keilmuan"
      subtitle="Opini, refleksi metodologi pembelajaran bahasa Arab, dan gagasan intelektual dari tim redaksi serta kontributor."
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
