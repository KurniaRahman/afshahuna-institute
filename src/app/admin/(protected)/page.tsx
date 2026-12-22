import { redirect } from 'next/navigation';
import { AlertCircle, CheckCircle2, Clock, FileEdit, GraduationCap, Inbox } from 'lucide-react';
import { adminPath } from '@/lib/auth/admin-path';
import { ALL_INTERNAL_ROLES } from '@/lib/auth/rbac';
import { requireRole } from '@/lib/auth/server';
import { getAdminDashboardStats } from '@/lib/data/site';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  try {
    await requireRole(ALL_INTERNAL_ROLES);
  } catch {
    redirect(adminPath('/login'));
  }

  const stats = await getAdminDashboardStats();

  const totalArticles =
    stats.articlesByStatus.draft +
    stats.articlesByStatus.review +
    stats.articlesByStatus.published;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <h1 className="font-heading text-2xl font-bold text-[#111827]">
          Dashboard Ringkasan CMS
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Pantau status naskah publikasi, program kelas aktif, dan pendaftaran masuk Afshahuna Institute.
        </p>

        {!stats.isDatabaseConnected && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#D97706]/30 bg-[#D97706]/10 p-3.5 text-sm text-[#92400e]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
            <div>
              <p className="font-semibold">Database PostgreSQL belum terhubung</p>
              <p className="mt-0.5 text-xs">
                Atur <code className="rounded bg-white/70 px-1 py-0.5">DATABASE_URL</code> dan jalankan migrasi serta seed untuk menampilkan statistik langsung dari database.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Ringkasan Statistik Utama */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#4B5563]">Total Publikasi</span>
            <CheckCircle2 className="h-5 w-5 text-[#00A650]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-[#111827]">
            {totalArticles}
          </p>
          <p className="mt-1 text-xs text-[#4B5563]">
            Published: {stats.articlesByStatus.published} • Review: {stats.articlesByStatus.review} • Draft: {stats.articlesByStatus.draft}
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#4B5563]">Program Kelas Aktif</span>
            <GraduationCap className="h-5 w-5 text-[#14532D]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-[#111827]">
            {stats.activeProgramsCount}
          </p>
          <p className="mt-1 text-xs text-[#4B5563]">
            Katalog Kelas &amp; Kelas Intensif (open / limited)
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#4B5563]">Leads Baru (Belum Dihubungi)</span>
            <Inbox className="h-5 w-5 text-[#DC2626]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-[#111827]">
            {stats.newInquiriesCount}
          </p>
          <p className="mt-1 text-xs text-[#4B5563]">
            Pendaftaran kelas &amp; pengajuan Proofreading berstatus baru
          </p>
        </div>
      </div>

      {/* Rincian Status Publikasi */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <h2 className="font-heading text-lg font-bold text-[#111827]">
          Status Alur Naskah Redaksi
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-lg border border-[#E5E7EB] bg-[#F4F7F5] p-4">
            <FileEdit className="h-5 w-5 text-[#4B5563]" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium uppercase text-[#4B5563]">Draft</p>
              <p className="font-heading text-xl font-bold text-[#111827]">
                {stats.articlesByStatus.draft}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-lg border border-[#E5E7EB] bg-[#F4F7F5] p-4">
            <Clock className="h-5 w-5 text-[#D97706]" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium uppercase text-[#4B5563]">Review</p>
              <p className="font-heading text-xl font-bold text-[#111827]">
                {stats.articlesByStatus.review}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-lg border border-[#E5E7EB] bg-[#F4F7F5] p-4">
            <CheckCircle2 className="h-5 w-5 text-[#00A650]" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium uppercase text-[#4B5563]">Published</p>
              <p className="font-heading text-xl font-bold text-[#111827]">
                {stats.articlesByStatus.published}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
