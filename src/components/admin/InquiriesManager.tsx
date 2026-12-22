'use client';

import { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, MessageCircle } from 'lucide-react';
import { updateInquiryStatusAction } from '@/lib/actions/inquiries';
import type { AdminInquiryItem, InquiryStatus } from '@/lib/data/inquiries';
import { buildWhatsAppUrl } from '@/lib/navigation';

interface InquiriesManagerProps {
  inquiries: AdminInquiryItem[];
}

const STATUS_BADGE: Record<InquiryStatus, string> = {
  baru: 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/30',
  dihubungi: 'bg-[#D97706]/10 text-[#D97706] border-[#D97706]/30',
  terkonfirmasi: 'bg-[#D1FAE5] text-[#14532D] border-[#00A650]/30',
  batal: 'bg-[#F4F7F5] text-[#4B5563] border-[#E5E7EB]',
};

export function InquiriesManager({ inquiries }: InquiriesManagerProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ error?: string; message?: string } | null>(null);

  const handleStatusChange = async (id: string, nextStatus: InquiryStatus) => {
    setBusyId(id);
    setFeedback(null);
    const res = await updateInquiryStatusAction(id, nextStatus);
    setFeedback(res);
    setBusyId(null);
  };

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));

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
        {inquiries.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-heading text-base font-semibold text-[#111827]">
              Belum ada data pendaftar yang cocok
            </p>
            <p className="mt-1 text-sm text-[#4B5563]">
              Setiap pendaftaran kelas atau pengajuan Proofreading dari halaman publik akan tercatat otomatis di sini.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F4F7F5] text-xs uppercase text-[#4B5563]">
                  <th className="px-4 py-3">Pendaftar</th>
                  <th className="px-4 py-3">Tipe &amp; Layanan</th>
                  <th className="px-4 py-3">Catatan</th>
                  <th className="px-4 py-3">Status Tindak Lanjut</th>
                  <th className="px-4 py-3 text-right">WhatsApp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {inquiries.map((item) => {
                  const isBusy = busyId === item.id;
                  const waGreeting =
                    item.inquiryType === 'program'
                      ? `Assalamualaikum ${item.fullName}, kami dari admin Afshahuna Institute menindaklanjuti pendaftaran Anda untuk program ${item.programTitle || 'kelas kami'}.`
                      : `Assalamualaikum ${item.fullName}, kami dari admin Afshahuna Institute menindaklanjuti pengajuan layanan Proofreading (${item.documentType || 'naskah'}).`;

                  return (
                    <tr key={item.id} className="hover:bg-[#F4F7F5]/60">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#111827]">{item.fullName}</p>
                        <p className="text-xs text-[#4B5563]">{item.whatsappNumber}</p>
                        {item.email && <p className="text-xs text-[#4B5563]">{item.email}</p>}
                        <p className="mt-1 text-[11px] text-[#4B5563]">
                          {formatDate(item.createdAt)}
                        </p>
                      </td>

                      <td className="px-4 py-3.5 text-xs">
                        <span
                          className={`inline-block rounded px-2 py-0.5 font-semibold uppercase ${
                            item.inquiryType === 'program'
                              ? 'bg-[#D1FAE5] text-[#14532D]'
                              : 'bg-[#14532D] text-white'
                          }`}
                        >
                          {item.inquiryType === 'program' ? 'Kelas' : 'Proofreading'}
                        </span>
                        {item.inquiryType === 'program' ? (
                          <div className="mt-1.5">
                            <p className="font-semibold text-[#111827]">
                              {item.programTitle || 'Program Kelas'}
                            </p>
                            {item.selectedMode && (
                              <p className="text-[#4B5563]">
                                Mode: <span className="uppercase">{item.selectedMode}</span>
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="mt-1.5">
                            <p className="font-semibold text-[#111827]">{item.documentType}</p>
                            {item.estimatedVolume && (
                              <p className="text-[#4B5563]">Volume: {item.estimatedVolume}</p>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="max-w-xs px-4 py-3.5 text-xs text-[#4B5563]">
                        {item.notes ? (
                          <p className="line-clamp-3 whitespace-pre-line">{item.notes}</p>
                        ) : (
                          <span>—</span>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Status ${item.fullName}`}
                            value={item.status}
                            disabled={isBusy}
                            onChange={(e) =>
                              handleStatusChange(item.id, e.target.value as InquiryStatus)
                            }
                            className={`rounded-md border px-2.5 py-1 text-xs font-semibold capitalize ${STATUS_BADGE[item.status]}`}
                          >
                            <option value="baru">Baru</option>
                            <option value="dihubungi">Dihubungi</option>
                            <option value="terkonfirmasi">Terkonfirmasi</option>
                            <option value="batal">Batal</option>
                          </select>
                          {isBusy && <Loader2 className="h-3.5 w-3.5 animate-spin text-[#14532D]" />}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <a
                          href={buildWhatsAppUrl(item.whatsappNumber, waGreeting)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#00A650] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#008f45]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Chat WA</span>
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
