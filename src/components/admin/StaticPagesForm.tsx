'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import {
  saveStaticPagesAction,
  type SettingsActionState,
} from '@/lib/actions/settings';
import type {
  AboutPageContent,
  ContactPageContent,
  FaqItem,
  HelpPageContent,
} from '@/lib/data/static-pages';

interface StaticPagesFormProps {
  about: AboutPageContent;
  contact: ContactPageContent;
  help: HelpPageContent;
}

const initialState: SettingsActionState = {};

export function StaticPagesForm({ about, contact, help }: StaticPagesFormProps) {
  const [state, formAction, isPending] = useActionState(saveStaticPagesAction, initialState);
  const [faqs, setFaqs] = useState<FaqItem[]>(help.faqs);

  const addFaq = () => {
    setFaqs((prev) => [...prev, { question: '', answer: '' }]);
  };

  const removeFaq = (idx: number) => {
    setFaqs((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateFaq = (idx: number, field: keyof FaqItem, value: string) => {
    setFaqs((prev) => prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item)));
  };

  return (
    <form action={formAction} className="space-y-6">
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

      {/* Bagian Tentang */}
      <section className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
          <h2 className="font-heading text-lg font-bold text-[#111827]">
            1. Halaman Tentang (/tentang)
          </h2>
          <Link
            href="/tentang"
            target="_blank"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#00A650] hover:underline"
          >
            <span>Lihat /tentang</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div>
          <label htmlFor="aboutTitle" className="block text-xs font-semibold text-[#111827]">
            Judul Halaman Tentang
          </label>
          <input
            id="aboutTitle"
            name="aboutTitle"
            type="text"
            required
            defaultValue={about.title}
            className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
          />
        </div>

        <div>
          <label htmlFor="aboutDescription" className="block text-xs font-semibold text-[#111827]">
            Profil Singkat Lembaga
          </label>
          <textarea
            id="aboutDescription"
            name="aboutDescription"
            rows={3}
            required
            defaultValue={about.description}
            className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
          />
        </div>

        <div>
          <label htmlFor="aboutVision" className="block text-xs font-semibold text-[#111827]">
            Visi Lembaga
          </label>
          <textarea
            id="aboutVision"
            name="aboutVision"
            rows={2}
            required
            defaultValue={about.vision}
            className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="aboutMissionsRaw" className="block text-xs font-semibold text-[#111827]">
              Misi Lembaga (1 poin per baris)
            </label>
            <textarea
              id="aboutMissionsRaw"
              name="aboutMissionsRaw"
              rows={5}
              required
              defaultValue={about.missions.join('\n')}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
            />
          </div>

          <div>
            <label htmlFor="teamMembersRaw" className="block text-xs font-semibold text-[#111827]">
              Tim Keilmuan (format per baris: <code>Nama | Peran</code>)
            </label>
            <textarea
              id="teamMembersRaw"
              name="teamMembersRaw"
              rows={5}
              required
              defaultValue={about.teamMembers.map((m) => `${m.name} | ${m.role}`).join('\n')}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
            />
          </div>
        </div>
      </section>

      {/* Bagian Kontak */}
      <section className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
          <h2 className="font-heading text-lg font-bold text-[#111827]">
            2. Halaman Kontak (/kontak)
          </h2>
          <Link
            href="/kontak"
            target="_blank"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#00A650] hover:underline"
          >
            <span>Lihat /kontak</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div>
          <label htmlFor="contactTitle" className="block text-xs font-semibold text-[#111827]">
            Judul Halaman Kontak
          </label>
          <input
            id="contactTitle"
            name="contactTitle"
            type="text"
            required
            defaultValue={contact.title}
            className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
          />
        </div>

        <div>
          <label htmlFor="contactDescription" className="block text-xs font-semibold text-[#111827]">
            Deskripsi Pengantar Kontak
          </label>
          <textarea
            id="contactDescription"
            name="contactDescription"
            rows={2}
            required
            defaultValue={contact.description}
            className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
          />
        </div>
      </section>

      {/* Bagian Bantuan & Kirim Tulisan */}
      <section className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
          <h2 className="font-heading text-lg font-bold text-[#111827]">
            3. Halaman Bantuan &amp; Kirim Tulisan (/bantuan)
          </h2>
          <Link
            href="/bantuan"
            target="_blank"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#00A650] hover:underline"
          >
            <span>Lihat /bantuan</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="helpTitle" className="block text-xs font-semibold text-[#111827]">
              Judul Halaman Bantuan
            </label>
            <input
              id="helpTitle"
              name="helpTitle"
              type="text"
              required
              defaultValue={help.title}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
            />
          </div>

          <div>
            <label htmlFor="submissionEmail" className="block text-xs font-semibold text-[#111827]">
              Email Redaksi Kirim Tulisan (<code>mailto:</code>)
            </label>
            <input
              id="submissionEmail"
              name="submissionEmail"
              type="email"
              required
              defaultValue={help.submissionEmail}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="submissionGuidelinesRaw"
            className="block text-xs font-semibold text-[#111827]"
          >
            Ketentuan Kirim Tulisan (1 poin per baris)
          </label>
          <textarea
            id="submissionGuidelinesRaw"
            name="submissionGuidelinesRaw"
            rows={4}
            required
            defaultValue={help.submissionGuidelines.join('\n')}
            className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
          />
        </div>

        <div className="space-y-3 border-t border-[#E5E7EB] pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#111827]">Daftar FAQ ({faqs.length})</h3>
            <button
              type="button"
              onClick={addFaq}
              className="inline-flex items-center gap-1 rounded-lg border border-[#14532D] px-3 py-1 text-xs font-semibold text-[#14532D] hover:bg-[#F4F7F5]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah FAQ</span>
            </button>
          </div>

          <input type="hidden" name="faqsJson" value={JSON.stringify(faqs)} />

          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-lg border border-[#E5E7EB] bg-[#F4F7F5] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#14532D]">FAQ #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeFaq(idx)}
                    aria-label={`Hapus FAQ ${idx + 1}`}
                    className="rounded p-1 text-[#DC2626] hover:bg-[#DC2626]/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={faq.question}
                  onChange={(e) => updateFaq(idx, 'question', e.target.value)}
                  placeholder="Pertanyaan..."
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-sm text-[#111827]"
                />
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) => updateFaq(idx, 'answer', e.target.value)}
                  placeholder="Jawaban..."
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-sm text-[#111827]"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0f3f22] disabled:opacity-60"
      >
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        <span>Simpan Seluruh Halaman Statis</span>
      </button>
    </form>
  );
}
