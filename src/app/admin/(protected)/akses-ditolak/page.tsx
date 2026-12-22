import Link from 'next/link';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { adminPath } from '@/lib/auth/admin-path';
import { getCurrentSession } from '@/lib/auth/server';
import { getAdminRouteRule, ROLE_LABELS } from '@/lib/auth/rbac';

interface AccessDeniedPageProps {
  searchParams: Promise<{ from?: string }>;
}

export default async function AccessDeniedPage({ searchParams }: AccessDeniedPageProps) {
  const [{ from }, session] = await Promise.all([searchParams, getCurrentSession()]);
  const rule = from ? getAdminRouteRule(from) : null;

  return (
    <div className="rounded-xl border border-[#DC2626]/25 bg-white p-8 shadow-sm">
      <div className="flex max-w-xl flex-col items-start gap-4">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#DC2626]/10 px-3 py-1 text-xs font-semibold text-[#DC2626]">
          <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          403 — Akses Ditolak (RBAC)
        </span>

        <h1 className="font-heading text-2xl font-bold text-[#111827]">
          Anda Tidak Memiliki Izin Membuka Halaman Ini
        </h1>

        <p className="text-sm leading-relaxed text-[#4B5563]">
          {session ? (
            <>
              Akun Anda ({session.email}) masuk dengan peran{' '}
              <strong className="text-[#111827]">{ROLE_LABELS[session.role]}</strong>.
            </>
          ) : (
            'Sesi Anda tidak memiliki izin untuk halaman ini.'
          )}{' '}
          {from && (
            <>
              Rute <code className="rounded bg-[#F4F7F5] px-1.5 py-0.5 text-[#111827]">{from}</code>{' '}
              {rule
                ? `(${rule.label}) hanya dapat diakses oleh ${rule.allowedRoles
                    .map((r) => ROLE_LABELS[r])
                    .join(' atau ')}.`
                : 'dibatasi oleh kebijakan hak akses sistem.'}
            </>
          )}
        </p>

        <div className="mt-2 rounded-lg border border-[#E5E7EB] bg-[#F4F7F5] p-4 text-xs text-[#4B5563]">
          <p className="font-semibold text-[#111827]">Modul yang dapat diakses Redaktur:</p>
          <p className="mt-1">
            Dashboard Ringkasan, Publikasi (Esai &amp; Artikel), Program &amp; Kelas, Layanan Proofreading, Kategori &amp; Tag, dan Pendaftar / Leads.
          </p>
        </div>

        <Link
          href={adminPath('/')}
          className="mt-2 inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0f3f22]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Dashboard</span>
        </Link>
      </div>
    </div>
  );
}
