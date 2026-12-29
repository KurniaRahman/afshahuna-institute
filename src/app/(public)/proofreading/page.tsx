import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, Clock, FileCheck2, Wallet } from 'lucide-react';
import { ProofreadingRequestForm } from '@/components/programs/ProofreadingRequestForm';
import { getProofreadingSettings } from '@/lib/data/programs';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Layanan Proofreading & Penyuntingan Naskah Ilmiah',
  description:
    'Layanan penyuntingan bahasa Indonesia akademik, kaidah EYD V, transliterasi Arab-Latin, dan perapihan sitasi untuk skripsi, tesis, dan artikel jurnal.',
};

export default async function ProofreadingPage() {
  const settings = await getProofreadingSettings();

  return (
    <main className="pb-16">
      <section className="border-b border-[#E5E7EB] bg-[#F4F7F5] py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <nav aria-label="Breadcrumb" className="text-xs text-[#4B5563]">
            <Link href="/" className="hover:text-[#14532D] hover:underline">
              Beranda
            </Link>
            <span className="mx-2">/</span>
            <span className="font-semibold text-[#14532D]">Proofreading</span>
          </nav>

          <h1 className="mt-3 max-w-3xl font-heading text-2xl font-bold leading-tight text-[#111827] sm:text-3xl lg:text-4xl">
            {settings.title}
          </h1>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#4B5563] sm:text-sm lg:text-base">
            {settings.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto mt-10 max-w-7xl px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Informasi Layanan (7 cols — Bebas Iklan) */}
          <div className="space-y-8 lg:col-span-7">
            <div className="space-y-3">
              <h2 className="border-l-4 border-[#00A650] pl-3 font-heading text-lg font-bold text-[#111827] sm:text-xl">
                Cakupan Layanan Penyuntingan
              </h2>
              <p className="text-xs leading-relaxed text-[#4B5563] sm:text-sm lg:text-base">{settings.description}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E5E7EB] bg-[#F4F7F5] p-4 sm:p-5">
                <div className="flex items-center gap-2 text-[#14532D]">
                  <Clock className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                  <h3 className="font-heading text-xs font-bold uppercase tracking-wide sm:text-sm">
                    Estimasi Pengerjaan
                  </h3>
                </div>
                <p className="mt-2 text-xs font-medium text-[#111827] sm:text-sm">
                  {settings.estimatedTurnaround}
                </p>
              </div>

              <div className="rounded-xl border border-[#E5E7EB] bg-[#F4F7F5] p-4 sm:p-5">
                <div className="flex items-center gap-2 text-[#14532D]">
                  <Wallet className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                  <h3 className="font-heading text-xs font-bold uppercase tracking-wide sm:text-sm">
                    Panduan Tarif
                  </h3>
                </div>
                <p className="mt-2 text-xs font-medium text-[#111827] sm:text-sm">
                  {settings.pricingGuide}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-sm sm:p-6">
              <div className="flex items-center gap-2 text-[#14532D]">
                <FileCheck2 className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                <h2 className="font-heading text-base font-bold text-[#111827] sm:text-lg">
                  Jenis Dokumen yang Diterima
                </h2>
              </div>

              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {settings.documentTypes.map((doc) => (
                  <li
                    key={doc}
                    className="flex items-center gap-2.5 rounded-lg border border-[#E5E7EB] bg-[#F4F7F5] px-3.5 py-2.5 text-xs font-semibold text-[#111827] sm:px-4 sm:py-3 sm:text-sm"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A650]" aria-hidden="true" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#D1FAE5] bg-[#14532D] p-5 text-white sm:p-6">
              <h2 className="font-heading text-base font-bold sm:text-lg">Alur Pengerjaan Singkat</h2>
              <ol className="mt-3 space-y-2 text-xs text-white/90 sm:text-sm">
                <li>1. Isi formulir pengajuan di samping untuk mencatat kebutuhan naskah Anda.</li>
                <li>2. Lanjutkan konfirmasi di WhatsApp admin &amp; kirimkan draf dokumen (.docx).</li>
                <li>3. Tim penyunting melakukan estimasi halaman/waktu serta penjadwalan revisi.</li>
                <li>4. Naskah dikembalikan dalam versi bersih dan versi bertanda revisi (<em>Track Changes</em>).</li>
              </ol>
            </div>
          </div>

          {/* Formulir Pengajuan (5 cols) */}
          <aside className="lg:col-span-5">
            <ProofreadingRequestForm documentTypes={settings.documentTypes} />
          </aside>
        </div>
      </section>
    </main>
  );
}
