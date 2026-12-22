'use client';

import { useActionState, useEffect, useRef } from 'react';
import { AlertCircle, CheckCircle2, Loader2, MessageCircle } from 'lucide-react';
import {
  submitProofreadingInquiryAction,
  type InquirySubmitState,
} from '@/lib/actions/inquiries';

interface ProofreadingRequestFormProps {
  documentTypes: string[];
}

const initialState: InquirySubmitState = {};

export function ProofreadingRequestForm({ documentTypes }: ProofreadingRequestFormProps) {
  const [state, formAction, isPending] = useActionState(
    submitProofreadingInquiryAction,
    initialState
  );
  const openedRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (state.success && state.whatsappUrl && openedRef.current !== state.whatsappUrl) {
      openedRef.current = state.whatsappUrl;
      window.open(state.whatsappUrl, '_blank', 'noopener,noreferrer');
    }
  }, [state.success, state.whatsappUrl]);

  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
      <h2 className="font-heading text-xl font-bold text-[#111827]">
        Formulir Pengajuan Proofreading
      </h2>
      <p className="mt-1 text-xs text-[#4B5563]">
        Lengkapi rincian naskah Anda untuk dicatat dan langsung dikonsultasikan via WhatsApp admin.
      </p>

      {state.error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 p-3 text-sm text-[#991b1b]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
          <span>{state.error}</span>
        </div>
      )}

      {state.success && state.whatsappUrl ? (
        <div className="mt-4 space-y-4 rounded-xl border border-[#00A650]/30 bg-[#D1FAE5] p-5">
          <div className="flex items-start gap-2.5 text-sm text-[#14532D]">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#00A650]" />
            <div>
              <p className="font-bold">Pengajuan Proofreading Tercatat!</p>
              <p className="mt-0.5 text-xs">
                Klik tombol di bawah untuk mengirim rincian naskah Anda ke WhatsApp admin resmi Afshahuna Institute.
              </p>
            </div>
          </div>

          <a
            href={state.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#00A650] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#008f45]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Buka WhatsApp Admin Sekarang</span>
          </a>
        </div>
      ) : (
        <form action={formAction} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pr-name" className="block text-xs font-semibold text-[#111827]">
                Nama Lengkap
              </label>
              <input
                id="pr-name"
                name="fullName"
                type="text"
                required
                placeholder="Nama lengkap Anda"
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pr-wa" className="block text-xs font-semibold text-[#111827]">
                Nomor WhatsApp Aktif
              </label>
              <input
                id="pr-wa"
                name="whatsappNumber"
                type="tel"
                required
                placeholder="081234567890"
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pr-email" className="block text-xs font-semibold text-[#111827]">
              Email (Opsional)
            </label>
            <input
              id="pr-email"
              name="email"
              type="email"
              placeholder="nama@email.com"
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pr-doc-type" className="block text-xs font-semibold text-[#111827]">
                Jenis Dokumen
              </label>
              <select
                id="pr-doc-type"
                name="documentType"
                defaultValue={documentTypes[0] ?? 'Skripsi'}
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
              >
                {documentTypes.map((dt) => (
                  <option key={dt} value={dt}>
                    {dt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pr-volume" className="block text-xs font-semibold text-[#111827]">
                Estimasi Halaman / Kata
              </label>
              <input
                id="pr-volume"
                name="estimatedVolume"
                type="text"
                required
                placeholder="Misal: 85 halaman / 18.000 kata"
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pr-notes" className="block text-xs font-semibold text-[#111827]">
              Catatan Tambahan (Opsional)
            </label>
            <textarea
              id="pr-notes"
              name="notes"
              rows={3}
              placeholder="Target tenggat waktu, gaya selingkung (APA/Chicago), atau kebutuhan transliterasi..."
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#14532D] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0f3f22] disabled:opacity-60"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Mengirim Pengajuan...</span>
              </>
            ) : (
              <>
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Ajukan Proofreading &amp; Hubungi WhatsApp</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
