'use client';

import { useActionState, useEffect, useRef } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Lock, MessageCircle } from 'lucide-react';
import {
  submitProgramInquiryAction,
  type InquirySubmitState,
} from '@/lib/actions/inquiries';
import type { DeliveryMode, RegistrationStatus } from '@/lib/data/programs';

interface ProgramRegistrationFormProps {
  programId: string;
  programTitle: string;
  deliveryMode: DeliveryMode;
  registrationStatus: RegistrationStatus;
}

const initialState: InquirySubmitState = {};

export function ProgramRegistrationForm({
  programId,
  programTitle,
  deliveryMode,
  registrationStatus,
}: ProgramRegistrationFormProps) {
  const [state, formAction, isPending] = useActionState(
    submitProgramInquiryAction,
    initialState
  );
  const openedRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (state.success && state.whatsappUrl && openedRef.current !== state.whatsappUrl) {
      openedRef.current = state.whatsappUrl;
      window.open(state.whatsappUrl, '_blank', 'noopener,noreferrer');
    }
  }, [state.success, state.whatsappUrl]);

  if (registrationStatus === 'closed') {
    return (
      <div className="rounded-xl border border-[#DC2626]/25 bg-[#DC2626]/5 p-6">
        <div className="flex items-start gap-3">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" aria-hidden="true" />
          <div>
            <h2 className="font-heading text-base font-bold text-[#111827]">
              Pendaftaran Kelas Ditutup
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#4B5563]">
              Kuota untuk program <strong>{programTitle}</strong> pada batch ini telah ditutup. Silakan pilih program lain di Katalog Kelas atau hubungi admin untuk jadwal batch berikutnya.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
      <h2 className="font-heading text-lg font-bold text-[#111827]">
        Formulir Pendaftaran &amp; Konsultasi
      </h2>
      <p className="mt-1 text-xs text-[#4B5563]">
        Data Anda dicatat sistem terlebih dahulu sebelum diarahkan ke WhatsApp admin resmi.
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
        <div className="mt-4 space-y-4 rounded-xl border border-[#00A650]/30 bg-[#D1FAE5] p-4">
          <div className="flex items-start gap-2.5 text-sm text-[#14532D]">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#00A650]" />
            <div>
              <p className="font-bold">Pendaftaran Berhasil Dicatat!</p>
              <p className="mt-0.5 text-xs">
                Jika jendela WhatsApp tidak terbuka otomatis, klik tombol di bawah untuk melanjutkan konfirmasi ke admin.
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
        <form action={formAction} className="mt-4 space-y-3.5">
          <input type="hidden" name="programId" value={programId} />

          <div>
            <label htmlFor="fullName" className="block text-xs font-semibold text-[#111827]">
              Nama Lengkap
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              required
              placeholder="Nama lengkap Anda"
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="whatsappNumber" className="block text-xs font-semibold text-[#111827]">
              Nomor WhatsApp Aktif
            </label>
            <input
              id="whatsappNumber"
              name="whatsappNumber"
              type="tel"
              required
              placeholder="081234567890"
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-xs font-semibold text-[#111827]">
              Email (Opsional)
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="nama@email.com"
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
            />
          </div>

          {deliveryMode === 'hybrid' && (
            <div>
              <label htmlFor="selectedMode" className="block text-xs font-semibold text-[#111827]">
                Pilihan Metode Kehadiran
              </label>
              <select
                id="selectedMode"
                name="selectedMode"
                defaultValue="online"
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
              >
                <option value="online">Online (Zoom / Daring)</option>
                <option value="offline">Offline (Tatap Muka di Lokasi)</option>
              </select>
            </div>
          )}

          <div>
            <label htmlFor="notes" className="block text-xs font-semibold text-[#111827]">
              Catatan / Pertanyaan (Opsional)
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={2}
              placeholder="Latar belakang atau pertanyaan seputar jadwal kelas..."
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0f3f22] disabled:opacity-60"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Mencatat Pendaftaran...</span>
              </>
            ) : (
              <>
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Daftar &amp; Konsultasi via WhatsApp</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
