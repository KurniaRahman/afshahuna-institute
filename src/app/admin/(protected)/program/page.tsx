import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Plus, Search } from 'lucide-react';
import { ProgramsList } from '@/components/admin/ProgramsList';
import { adminPath } from '@/lib/auth/admin-path';
import { ALL_INTERNAL_ROLES } from '@/lib/auth/rbac';
import { requireRole } from '@/lib/auth/server';
import {
  getAdminPrograms,
  type DeliveryMode,
  type ProgramGroup,
} from '@/lib/data/programs';

export const dynamic = 'force-dynamic';

interface AdminProgramPageProps {
  searchParams: Promise<{ group?: string; mode?: string; q?: string }>;
}

export default async function AdminProgramPage({ searchParams }: AdminProgramPageProps) {
  try {
    await requireRole(ALL_INTERNAL_ROLES);
  } catch {
    redirect(adminPath('/akses-ditolak?from=/admin/program'));
  }

  const params = await searchParams;
  const groupType =
    params.group === 'katalog_kelas' || params.group === 'kelas_intensif'
      ? (params.group as ProgramGroup)
      : undefined;
  const deliveryMode =
    params.mode === 'online' || params.mode === 'offline' || params.mode === 'hybrid'
      ? (params.mode as DeliveryMode)
      : undefined;
  const q = params.q?.trim() || undefined;

  const programs = await getAdminPrograms({ groupType, deliveryMode, q });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#111827]">
            Manajemen Program &amp; Kelas
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Kelola Katalog Kelas dan Kelas Intensif beserta metode Online / Offline / Hybrid, lokasi, dan tarif promo.
          </p>
        </div>

        <Link
          href={adminPath('/program/baru')}
          className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0f3f22]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Program Baru</span>
        </Link>
      </div>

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
            placeholder="Cari nama program atau pengajar..."
            className="w-full rounded-lg border border-[#E5E7EB] py-2 pl-9 pr-3 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
          />
        </div>

        <select
          name="group"
          defaultValue={groupType ?? ''}
          className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
        >
          <option value="">Semua Kelompok</option>
          <option value="katalog_kelas">Katalog Kelas</option>
          <option value="kelas_intensif">Kelas Intensif</option>
        </select>

        <select
          name="mode"
          defaultValue={deliveryMode ?? ''}
          className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
        >
          <option value="">Semua Metode</option>
          <option value="online">Online</option>
          <option value="offline">Offline</option>
          <option value="hybrid">Hybrid</option>
        </select>

        <button
          type="submit"
          className="rounded-lg bg-[#14532D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0f3f22]"
        >
          Filter
        </button>

        {(groupType || deliveryMode || q) && (
          <Link
            href={adminPath('/program')}
            className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm font-medium text-[#4B5563] hover:bg-[#F4F7F5]"
          >
            Reset
          </Link>
        )}
      </form>

      <ProgramsList programs={programs} />
    </div>
  );
}
