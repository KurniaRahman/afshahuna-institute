'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Globe,
  Loader2,
  MapPin,
  Star,
  Trash2,
} from 'lucide-react';
import {
  deleteProgramAction,
  updateProgramStatusAction,
} from '@/lib/actions/programs';
import { ModalKonfirmasi } from '@/components/ui/ModalKonfirmasi';
import { adminPath } from '@/lib/auth/admin-path';
import type { AdminProgramListItem, RegistrationStatus } from '@/lib/data/programs';
import { formatRupiah } from '@/lib/navigation';

interface ProgramsListProps {
  programs: AdminProgramListItem[];
}

const STATUS_BADGE: Record<RegistrationStatus, string> = {
  open: 'bg-[#D1FAE5] text-[#14532D] border-[#00A650]/30',
  limited: 'bg-[#D97706]/10 text-[#D97706] border-[#D97706]/30',
  closed: 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/30',
};

export function ProgramsList({ programs }: ProgramsListProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [programAkanDihapus, setProgramAkanDihapus] = useState<AdminProgramListItem | null>(null);
  const [feedback, setFeedback] = useState<{ error?: string; message?: string } | null>(null);

  const handleStatusChange = async (id: string, nextStatus: RegistrationStatus) => {
    setBusyId(id);
    setFeedback(null);
    const res = await updateProgramStatusAction(id, nextStatus);
    setFeedback(res);
    setBusyId(null);
  };

  const handleKonfirmasiHapus = async () => {
    if (!programAkanDihapus) return;
    const target = programAkanDihapus;
    setBusyId(target.id);
    setFeedback(null);
    const res = await deleteProgramAction(target.id);
    setFeedback(res);
    setBusyId(null);
    setProgramAkanDihapus(null);
  };

  return (
    <div className="space-y-4">
      {feedback?.error && (
        <div className="flex items-center gap-2 rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 p-3 text-sm text-[#991b1b]">
          <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
          <span>{feedback.error}</span>
        </div>
      )}
      {feedback?.message && (
        <div className="flex items-center gap-2 rounded-lg border border-[#00A650]/30 bg-[#D1FAE5] p-3 text-sm text-[#14532D]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A650]" />
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
        {programs.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-heading text-base font-semibold text-[#111827]">
              Belum ada program kelas yang sesuai filter
            </p>
            <p className="mt-1 text-sm text-[#4B5563]">
              Tambahkan kelas Bahasa Arab, Kajian Turats, Pendampingan Riset, atau Kelas Intensif baru.
            </p>
            <Link
              href={adminPath('/program/baru')}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0f3f22]"
            >
              + Tambah Program Baru
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F4F7F5] text-xs uppercase text-[#4B5563]">
                  <th className="px-4 py-3">Program &amp; Kelompok</th>
                  <th className="px-4 py-3">Metode &amp; Lokasi</th>
                  <th className="px-4 py-3">Biaya</th>
                  <th className="px-4 py-3">Pendaftaran</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {programs.map((item) => {
                  const isBusy = busyId === item.id;
                  return (
                    <tr key={item.id} className="hover:bg-[#F4F7F5]/60">
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Link
                            href={adminPath(`/program/${item.id}`)}
                            className="font-semibold text-[#111827] hover:text-[#14532D] hover:underline"
                          >
                            {item.title}
                          </Link>
                          {item.isFeatured && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-[#14532D] px-1.5 py-0.5 text-[10px] font-bold text-white">
                              <Star className="h-2.5 w-2.5" />
                              Sorotan
                            </span>
                          )}
                          {item.badgeLabel && (
                            <span className="rounded bg-[#DC2626] px-1.5 py-0.5 text-[10px] font-bold text-white">
                              {item.badgeLabel}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-[#4B5563]">
                          {item.groupType === 'katalog_kelas' ? 'Katalog Kelas' : 'Kelas Intensif'} •{' '}
                          {item.categoryName} • {item.instructorName}
                        </p>
                      </td>

                      <td className="px-4 py-3.5 text-xs">
                        {item.deliveryMode === 'online' && (
                          <span className="inline-flex items-center gap-1 rounded bg-[#00A650] px-2 py-0.5 font-semibold text-white">
                            <Globe className="h-3 w-3" />
                            Online
                          </span>
                        )}
                        {item.deliveryMode === 'offline' && (
                          <span className="inline-flex items-center gap-1 rounded bg-[#D97706] px-2 py-0.5 font-semibold text-white">
                            <MapPin className="h-3 w-3" />
                            Offline
                          </span>
                        )}
                        {item.deliveryMode === 'hybrid' && (
                          <span className="inline-flex items-center gap-1 rounded bg-[#14532D] px-2 py-0.5 font-semibold text-white">
                            Hybrid
                          </span>
                        )}
                        {item.offlineLocation && (
                          <p className="mt-1 text-[#4B5563]">{item.offlineLocation}</p>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-xs">
                        {item.discountPrice !== null && item.discountPrice < item.price ? (
                          <div>
                            <span className="block text-[#DC2626] line-through">
                              {formatRupiah(item.price)}
                            </span>
                            <span className="font-bold text-[#14532D]">
                              {formatRupiah(item.discountPrice)}
                            </span>
                          </div>
                        ) : (
                          <span className="font-bold text-[#14532D]">
                            {item.price > 0 ? formatRupiah(item.price) : 'Gratis'}
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <select
                          aria-label={`Status pendaftaran ${item.title}`}
                          value={item.registrationStatus}
                          disabled={isBusy}
                          onChange={(e) =>
                            handleStatusChange(item.id, e.target.value as RegistrationStatus)
                          }
                          className={`rounded-md border px-2 py-1 text-xs font-semibold capitalize ${STATUS_BADGE[item.registrationStatus]}`}
                        >
                          <option value="open">Open</option>
                          <option value="limited">Limited</option>
                          <option value="closed">Closed</option>
                        </select>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/program/${item.slug}`}
                            target="_blank"
                            title="Lihat Halaman Publik"
                            className="rounded-lg border border-[#E5E7EB] p-1.5 text-[#4B5563] hover:bg-[#F4F7F5] hover:text-[#14532D]"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                          <Link
                            href={adminPath(`/program/${item.id}`)}
                            title="Sunting Program"
                            className="rounded-lg border border-[#E5E7EB] p-1.5 text-[#14532D] hover:bg-[#D1FAE5]"
                          >
                            <Edit3 className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setProgramAkanDihapus(item)}
                            title="Hapus Program"
                            className="rounded-lg border border-[#E5E7EB] p-1.5 text-[#DC2626] hover:bg-[#DC2626]/10 disabled:opacity-50"
                          >
                            {isBusy ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ModalKonfirmasi
        terbuka={Boolean(programAkanDihapus)}
        judul="Hapus Program"
        deskripsi="Program kelas yang dihapus tidak dapat dikembalikan lagi. Lanjutkan penghapusan program ini?"
        namaItem={programAkanDihapus?.title}
        labelKonfirmasi="Hapus Permanen"
        sedangMemproses={Boolean(programAkanDihapus && busyId === programAkanDihapus.id)}
        onKonfirmasi={handleKonfirmasiHapus}
        onTutup={() => setProgramAkanDihapus(null)}
      />
    </div>
  );
}
