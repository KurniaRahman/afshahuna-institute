import type { Metadata } from 'next';
import { ProgramCatalogView } from '@/components/programs/ProgramCatalogView';
import type { DeliveryMode } from '@/lib/data/programs';
import {
  getPublicProgramCatalog,
  type ProgramSortOption,
} from '@/lib/data/public-programs';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Kelas Intensif Penelitian & Bimbingan Riset',
  description:
    'Kelas Intensif Penelitian Kuantitatif, Penelitian Kualitatif, Kelas Privat, dan Kelas Kelompok (Online, Offline, Hybrid) di Afshahuna Institute.',
};

interface KelasIntensifPageProps {
  searchParams: Promise<{
    kategori?: string;
    mode?: string;
    q?: string;
    sort?: string;
  }>;
}

export default async function KelasIntensifPage({ searchParams }: KelasIntensifPageProps) {
  const params = await searchParams;
  const mode =
    params.mode === 'online' || params.mode === 'offline' || params.mode === 'hybrid'
      ? (params.mode as DeliveryMode)
      : undefined;
  const sort: ProgramSortOption =
    params.sort === 'termurah' || params.sort === 'termahal' ? params.sort : 'terbaru';

  const data = await getPublicProgramCatalog({
    groupType: 'kelas_intensif',
    kategori: params.kategori,
    mode,
    q: params.q,
    sort,
  });

  return (
    <ProgramCatalogView
      basePath="/kelas-intensif"
      heading="Kelas Intensif Afshahuna Institute"
      subtitle="Pelatihan metodologi penelitian kuantitatif, kualitatif, serta pendampingan privat maupun kelompok dengan pembimbing akademik berpengalaman."
      data={data}
      currentFilters={{
        kategori: params.kategori,
        mode,
        q: params.q,
        sort,
      }}
    />
  );
}
