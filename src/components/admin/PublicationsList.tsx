'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  ExternalLink,
  FileText,
  Loader2,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import {
  deleteArticleAction,
  updateArticleStatusAction,
} from '@/lib/actions/publications';
import { ModalKonfirmasi } from '@/components/ui/ModalKonfirmasi';
import { adminPath } from '@/lib/auth/admin-path';
import type { AdminArticleListItem, PublishStatus } from '@/lib/data/publications';

interface PublicationsListProps {
  articles: AdminArticleListItem[];
}

const STATUS_BADGE: Record<PublishStatus, string> = {
  draft: 'bg-[#F4F7F5] text-[#4B5563] border-[#E5E7EB]',
  review: 'bg-[#D97706]/10 text-[#D97706] border-[#D97706]/30',
  published: 'bg-[#D1FAE5] text-[#14532D] border-[#00A650]/30',
};

export function PublicationsList({ articles }: PublicationsListProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [itemAkanDihapus, setItemAkanDihapus] = useState<AdminArticleListItem | null>(null);
  const [feedback, setFeedback] = useState<{ error?: string; message?: string } | null>(null);

  const handleStatusChange = async (id: string, nextStatus: PublishStatus) => {
    setBusyId(id);
    setFeedback(null);
    const res = await updateArticleStatusAction(id, nextStatus);
    setFeedback(res);
    setBusyId(null);
  };

  const handleKonfirmasiHapus = async () => {
    if (!itemAkanDihapus) return;
    const target = itemAkanDihapus;
    setBusyId(target.id);
    setFeedback(null);
    const res = await deleteArticleAction(target.id);
    setFeedback(res);
    setBusyId(null);
    setItemAkanDihapus(null);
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
        {articles.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-heading text-base font-semibold text-[#111827]">
              Belum ada publikasi yang sesuai filter
            </p>
            <p className="mt-1 text-sm text-[#4B5563]">
              Mulai buat Esai, Berita Keilmuan, atau Kajian Naskah pertama Anda.
            </p>
            <Link
              href={adminPath('/publikasi/baru')}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0f3f22]"
            >
              + Tulis Naskah Baru
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F4F7F5] text-xs uppercase text-[#4B5563]">
                  <th className="px-4 py-3">Judul &amp; Kategori</th>
                  <th className="px-4 py-3">Tipe</th>
                  <th className="px-4 py-3">Penulis</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {articles.map((item) => {
                  const isBusy = busyId === item.id;
                  return (
                    <tr key={item.id} className="hover:bg-[#F4F7F5]/60">
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Link
                            href={adminPath(`/publikasi/${item.id}`)}
                            className="font-semibold text-[#111827] hover:text-[#14532D] hover:underline"
                          >
                            {item.title}
                          </Link>
                          {item.isHeadline && (
                            <span
                              title="Headline Slider"
                              className="inline-flex items-center gap-0.5 rounded bg-[#00A650] px-1.5 py-0.5 text-[10px] font-bold text-white"
                            >
                              <Sparkles className="h-2.5 w-2.5" />
                              Headline
                            </span>
                          )}
                          {item.isEditorsPick && (
                            <span
                              title="Pilihan Redaksi"
                              className="inline-flex items-center gap-0.5 rounded bg-[#14532D] px-1.5 py-0.5 text-[10px] font-bold text-white"
                            >
                              <Star className="h-2.5 w-2.5" />
                              Pilihan
                            </span>
                          )}
                          {item.hasPdf && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-[#F4F7F5] px-1.5 py-0.5 text-[10px] font-semibold text-[#14532D]">
                              <FileText className="h-2.5 w-2.5" />
                              PDF
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-[#4B5563]">
                          {item.categoryName} • /{item.slug}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="rounded bg-[#F4F7F5] px-2 py-0.5 text-xs font-semibold uppercase text-[#111827]">
                          {item.type}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-xs text-[#4B5563]">
                        {item.guestAuthorName ? (
                          <div>
                            <p className="font-medium text-[#111827]">{item.guestAuthorName}</p>
                            <p>Kontributor Eksternal</p>
                          </div>
                        ) : (
                          <span>{item.authorName}</span>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <select
                          aria-label={`Status ${item.title}`}
                          value={item.status}
                          disabled={isBusy}
                          onChange={(e) =>
                            handleStatusChange(item.id, e.target.value as PublishStatus)
                          }
                          className={`rounded-md border px-2 py-1 text-xs font-semibold capitalize ${STATUS_BADGE[item.status]}`}
                        >
                          <option value="draft">Draft</option>
                          <option value="review">Review</option>
                          <option value="published">Published</option>
                        </select>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {item.status === 'published' && (
                            <Link
                              href={`/${item.type === 'esai' ? 'esai' : 'artikel'}/${item.slug}`}
                              target="_blank"
                              title="Lihat di Situs Publik"
                              className="rounded-lg border border-[#E5E7EB] p-1.5 text-[#4B5563] hover:bg-[#F4F7F5] hover:text-[#14532D]"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Link>
                          )}
                          <Link
                            href={adminPath(`/publikasi/${item.id}`)}
                            title="Sunting Naskah"
                            className="rounded-lg border border-[#E5E7EB] p-1.5 text-[#14532D] hover:bg-[#D1FAE5]"
                          >
                            <Edit3 className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setItemAkanDihapus(item)}
                            title="Hapus Naskah"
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
        terbuka={Boolean(itemAkanDihapus)}
        judul="Hapus Publikasi"
        deskripsi="Publikasi yang dihapus tidak dapat dikembalikan lagi. Pastikan Anda benar-benar ingin menghapus naskah ini."
        namaItem={itemAkanDihapus?.title}
        labelKonfirmasi="Hapus Permanen"
        sedangMemproses={Boolean(itemAkanDihapus && busyId === itemAkanDihapus.id)}
        onKonfirmasi={handleKonfirmasiHapus}
        onTutup={() => setItemAkanDihapus(null)}
      />
    </div>
  );
}
