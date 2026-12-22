'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, ExternalLink, Loader2, Save } from 'lucide-react';
import {
  saveProofreadingSettingsAction,
  type ProgramActionState,
} from '@/lib/actions/programs';
import type { ProofreadingPageSettings } from '@/lib/data/programs';

interface ProofreadingSettingsFormProps {
  settings: ProofreadingPageSettings;
}

const initialState: ProgramActionState = {};

export function ProofreadingSettingsForm({ settings }: ProofreadingSettingsFormProps) {
  const [state, formAction, isPending] = useActionState(
    saveProofreadingSettingsAction,
    initialState
  );

  return (
    <form action={formAction} className="space-y-5 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-[#111827]">
            Konfigurasi Halaman Layanan Proofreading
          </h2>
          <p className="text-xs text-[#4B5563]">
            Disimpan pada <code>site_settings</code> (<code>key = &apos;proofreading_page&apos;</code>).
          </p>
        </div>

        <Link
          href="/proofreading"
          target="_blank"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00A650] hover:underline"
        >
          <span>Lihat Halaman /proofreading</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {state.error && (
        <div className="flex items-center gap-2 rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 p-3 text-sm text-[#991b1b]">
          <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
          <span>{state.error}</span>
        </div>
      )}

      {state.success && state.message && (
        <div className="flex items-center gap-2 rounded-lg border border-[#00A650]/30 bg-[#D1FAE5] p-3 text-sm text-[#14532D]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A650]" />
          <span>{state.message}</span>
        </div>
      )}

      <div>
        <label htmlFor="pr-title" className="block text-xs font-semibold text-[#111827]">
          Judul Utama Layanan
        </label>
        <input
          id="pr-title"
          name="title"
          type="text"
          required
          defaultValue={settings.title}
          className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="pr-subtitle" className="block text-xs font-semibold text-[#111827]">
          Subjudul / Tagline Layanan
        </label>
        <textarea
          id="pr-subtitle"
          name="subtitle"
          rows={2}
          required
          defaultValue={settings.subtitle}
          className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="pr-desc" className="block text-xs font-semibold text-[#111827]">
          Cakupan Layanan &amp; Penjelasan Lengkap
        </label>
        <textarea
          id="pr-desc"
          name="description"
          rows={4}
          required
          defaultValue={settings.description}
          className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="pr-docs" className="block text-xs font-semibold text-[#111827]">
            Jenis Dokumen Diterima (pisahkan dengan koma atau baris baru)
          </label>
          <textarea
            id="pr-docs"
            name="documentTypesRaw"
            rows={4}
            required
            defaultValue={settings.documentTypes.join('\n')}
            className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
          />
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="pr-turnaround" className="block text-xs font-semibold text-[#111827]">
              Estimasi Waktu Pengerjaan
            </label>
            <input
              id="pr-turnaround"
              name="estimatedTurnaround"
              type="text"
              required
              defaultValue={settings.estimatedTurnaround}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="pr-pricing" className="block text-xs font-semibold text-[#111827]">
              Panduan Tarif Layanan
            </label>
            <textarea
              id="pr-pricing"
              name="pricingGuide"
              rows={2}
              required
              defaultValue={settings.pricingGuide}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0f3f22] disabled:opacity-60"
      >
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        <span>Simpan Pengaturan Proofreading</span>
      </button>
    </form>
  );
}
