import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, HelpCircle, Mail, PenLine } from 'lucide-react';
import { getStaticPagesData } from '@/lib/data/static-pages';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Pusat Bantuan, FAQ & Panduan Kirim Tulisan',
  description:
    'Pertanyaan umum seputar kelas Online/Offline, layanan Proofreading, serta panduan pengiriman naskah esai dan kajian ke redaksi Afshahuna Institute.',
};

export default async function BantuanPage() {
  const { help } = await getStaticPagesData();
  const mailtoSubject = encodeURIComponent('[Kirim Tulisan] Judul Naskah Anda');
  const mailtoHref = `mailto:${help.submissionEmail}?subject=${mailtoSubject}`;

  return (
    <main className="pb-16">
      <section className="border-b border-[#E5E7EB] bg-[#F4F7F5] py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <nav aria-label="Breadcrumb" className="text-xs text-[#4B5563]">
            <Link href="/" className="hover:text-[#14532D] hover:underline">
              Beranda
            </Link>
            <span className="mx-2">/</span>
            <span className="font-semibold text-[#14532D]">Bantuan</span>
          </nav>

          <h1 className="mt-3 max-w-3xl font-heading text-2xl font-bold leading-tight text-[#111827] sm:text-3xl lg:text-4xl">
            {help.title}
          </h1>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#4B5563] sm:text-sm lg:text-base">
            Temukan jawaban seputar pendaftaran program kelas, layanan penyuntingan, serta ketentuan pengiriman tulisan bagi kontributor eksternal.
          </p>
        </div>
      </section>

      <section className="mx-auto mt-10 max-w-7xl space-y-12 px-4 sm:px-6">
        {/* Bagian Khusus #kirim-tulisan */}
        <div
          id="kirim-tulisan"
          className="scroll-mt-24 rounded-2xl border border-[#D1FAE5] bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E7EB] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="rounded-lg bg-[#14532D] p-2 text-white">
                <PenLine className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-heading text-lg font-bold text-[#111827] sm:text-xl">
                  Panduan Kirim Tulisan (Kontributor Eksternal)
                </h2>
                <p className="text-xs text-[#4B5563]">
                  Kirimkan esai atau kajian naskah terbaik Anda ke meja redaksi Afshahuna Institute.
                </p>
              </div>
            </div>

            <a
              href={mailtoHref}
              className="inline-flex items-center gap-2 rounded-lg bg-[#00A650] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#008f45] sm:py-2.5 sm:text-sm"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>Kirim Naskah ke {help.submissionEmail}</span>
            </a>
          </div>

          <ul className="mt-5 space-y-3">
            {help.submissionGuidelines.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-3 text-xs leading-relaxed text-[#111827] sm:text-sm">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#00A650]"
                  aria-hidden="true"
                />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* FAQ Terstruktur */}
        <div>
          <div className="mb-6 flex items-center gap-2.5">
            <HelpCircle className="h-5 w-5 text-[#14532D]" aria-hidden="true" />
            <h2 className="border-l-4 border-[#00A650] pl-3 font-heading text-lg font-bold text-[#111827] sm:text-xl lg:text-2xl">
              Pertanyaan yang Sering Diajukan (FAQ)
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {help.faqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#E5E7EB] bg-[#F4F7F5] p-4 sm:p-6"
              >
                <h3 className="font-heading text-sm font-bold text-[#111827] sm:text-base">
                  {faq.question}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4B5563] sm:text-sm">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
