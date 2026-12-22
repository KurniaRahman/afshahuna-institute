import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Plus, Search } from 'lucide-react';
import { PublicationsList } from '@/components/admin/PublicationsList';
import { adminPath } from '@/lib/auth/admin-path';
import { ALL_INTERNAL_ROLES } from '@/lib/auth/rbac';
import { requireRole } from '@/lib/auth/server';
import {
  getAdminArticles,
  type ArticleType,
  type PublishStatus,
} from '@/lib/data/publications';

export const dynamic = 'force-dynamic';

interface AdminPublikasiPageProps {
  searchParams: Promise<{ type?: string; status?: string; q?: string }>;
}

export default async function AdminPublikasiPage({ searchParams }: AdminPublikasiPageProps) {
  try {
    await requireRole(ALL_INTERNAL_ROLES);
  } catch {
    redirect(adminPath('/akses-ditolak?from=/admin/publikasi'));
  }

  const params = await searchParams;
  const type =
    params.type === 'esai' || params.type === 'artikel'
      ? (params.type as ArticleType)
      : undefined;
  const status =
    params.status === 'draft' || params.status === 'review' || params.status === 'published'
      ? (params.status as PublishStatus)
      : undefined;
  const q = params.q?.trim() || undefined;

  const articles = await getAdminArticles({ type, status, q });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#111827]">
            Manajemen Publikasi (Esai &amp; Artikel)
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Kelola esai, berita keilmuan, dan kajian naskah berlampiran PDF serta kurasi Headline &amp; Pilihan Redaksi.
          </p>
        </div>

        <Link
          href={adminPath('/publikasi/baru')}
          className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0f3f22]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tulis Naskah Baru</span>
        </Link>
      </div>

      {/* Filter Bar */}
      <form
        method="GET"
        className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-sm"
      >
        <div className="relative min-w-[220px] flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5563]"
            aria-hidden="true"
          />
          <input
            type="search"
            name="q"
            defaultValue={q ?? ''}
            placeholder="Cari judul atau ringkasan naskah..."
            className="w-full rounded-lg border border-[#E5E7EB] py-2 pl-9 pr-3 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
          />
        </div>

        <select
          name="type"
          defaultValue={type ?? ''}
          className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
        >
          <option value="">Semua Tipe</option>
          <option value="artikel">Artikel / Kajian</option>
          <option value="esai">Esai</option>
        </select>

        <select
          name="status"
          defaultValue={status ?? ''}
          className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
        >
          <option value="">Semua Status</option>
          <option value="draft">Draft</option>
          <option value="review">Review</option>
          <option value="published">Published</option>
        </select>

        <button
          type="submit"
          className="rounded-lg bg-[#14532D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0f3f22]"
        >
          Filter
        </button>

        {(type || status || q) && (
          <Link
            href={adminPath('/publikasi')}
            className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm font-medium text-[#4B5563] hover:bg-[#F4F7F5]"
          >
            Reset
          </Link>
        )}
      </form>

      <PublicationsList articles={articles} />
    </div>
  );
}
