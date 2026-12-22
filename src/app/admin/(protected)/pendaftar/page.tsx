import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Download, Search } from 'lucide-react';
import { InquiriesManager } from '@/components/admin/InquiriesManager';
import { adminPath } from '@/lib/auth/admin-path';
import { ALL_INTERNAL_ROLES } from '@/lib/auth/rbac';
import { requireRole } from '@/lib/auth/server';
import {
  getAdminInquiries,
  type InquiryStatus,
  type InquiryType,
} from '@/lib/data/inquiries';

export const dynamic = 'force-dynamic';

interface AdminPendaftarPageProps {
  searchParams: Promise<{ type?: string; status?: string; q?: string }>;
}

export default async function AdminPendaftarPage({ searchParams }: AdminPendaftarPageProps) {
  try {
    await requireRole(ALL_INTERNAL_ROLES);
  } catch {
    redirect(adminPath('/akses-ditolak?from=/admin/pendaftar'));
  }

  const params = await searchParams;
  const type: InquiryType | undefined =
    params.type === 'program' || params.type === 'proofreading' ? params.type : undefined;
  const status: InquiryStatus | undefined =
    params.status === 'baru' ||
    params.status === 'dihubungi' ||
    params.status === 'terkonfirmasi' ||
    params.status === 'batal'
      ? params.status
      : undefined;
  const q = params.q?.trim() || undefined;

  const inquiries = await getAdminInquiries({ type, status, q });

  const exportParams = new URLSearchParams();
  if (type) exportParams.set('type', type);
  if (status) exportParams.set('status', status);
  if (q) exportParams.set('q', q);
  const exportUrl = exportParams.toString()
    ? `/api/admin/inquiries/export?${exportParams.toString()}`
    : '/api/admin/inquiries/export';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#111827]">
            Manajemen Pendaftar &amp; Leads
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Pantau pendaftaran kelas serta pengajuan Proofreading, ubah status tindak lanjut, chat WhatsApp, atau ekspor CSV.
          </p>
        </div>

        <a
          href={exportUrl}
          className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0f3f22]"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Ekspor CSV ({inquiries.length})</span>
        </a>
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
            placeholder="Cari nama, nomor WA, email, atau catatan..."
            className="w-full rounded-lg border border-[#E5E7EB] py-2 pl-9 pr-3 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
          />
        </div>

        <select
          name="type"
          defaultValue={type ?? ''}
          className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
        >
          <option value="">Semua Tipe</option>
          <option value="program">Pendaftaran Kelas</option>
          <option value="proofreading">Proofreading</option>
        </select>

        <select
          name="status"
          defaultValue={status ?? ''}
          className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
        >
          <option value="">Semua Status</option>
          <option value="baru">Baru</option>
          <option value="dihubungi">Dihubungi</option>
          <option value="terkonfirmasi">Terkonfirmasi</option>
          <option value="batal">Batal</option>
        </select>

        <button
          type="submit"
          className="rounded-lg bg-[#14532D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0f3f22]"
        >
          Filter
        </button>

        {(type || status || q) && (
          <Link
            href={adminPath('/pendaftar')}
            className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm font-medium text-[#4B5563] hover:bg-[#F4F7F5]"
          >
            Reset
          </Link>
        )}
      </form>

      <InquiriesManager inquiries={inquiries} />
    </div>
  );
}
