import type { Metadata } from 'next';
import { ProgramCatalogView } from '@/components/programs/ProgramCatalogView';
import type { DeliveryMode } from '@/lib/data/programs';
import {
  getPublicProgramCatalog,
  type ProgramSortOption,
} from '@/lib/data/public-programs';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Katalog Kelas Bahasa Arab, Islamic Studies & Pendampingan Riset',
  description:
    'Jelajahi katalog kelas Bahasa Arab, Kajian Al-Qur’an & Turats, Pendampingan Skripsi/Tesis, dan Riset Artikel secara Online, Offline, maupun Hybrid.',
};

interface KatalogKelasPageProps {
  searchParams: Promise<{
    kategori?: string;
    mode?: string;
    q?: string;
    sort?: string;
  }>;
}

export default async function KatalogKelasPage({ searchParams }: KatalogKelasPageProps) {
  const params = await searchParams;
  const mode =
    params.mode === 'online' || params.mode === 'offline' || params.mode === 'hybrid'
      ? (params.mode as DeliveryMode)
      : undefined;
  const sort: ProgramSortOption =
    params.sort === 'termurah' || params.sort === 'termahal' ? params.sort : 'terbaru';

  const data = await getPublicProgramCatalog({
    groupType: 'katalog_kelas',
    kategori: params.kategori,
    mode,
    q: params.q,
    sort,
  });

  return (
    <ProgramCatalogView
      basePath="/katalog-kelas"
      heading="Katalog Kelas Afshahuna Institute"
      subtitle="Temukan kelas Bahasa Arab, Islamic Studies (Al-Qur’an & Kajian Turats), serta pendampingan tugas akhir dan riset artikel dalam format Online maupun Offline."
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
