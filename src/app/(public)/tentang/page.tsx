import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, CheckCircle2, Compass, Users } from 'lucide-react';
import { getStaticPagesData } from '@/lib/data/static-pages';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Tentang Lembaga & Tim Keilmuan',
  description:
    'Profil Afshahuna Institute, visi-misi studi naskah klasik dan bahasa Arab, serta susunan dewan dan tim keilmuan.',
};

export default async function TentangPage() {
  const { about } = await getStaticPagesData();

  return (
    <main className="pb-16">
      <section className="border-b border-[#E5E7EB] bg-[#F4F7F5] py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <nav aria-label="Breadcrumb" className="text-xs text-[#4B5563]">
            <Link href="/" className="hover:text-[#14532D] hover:underline">
              Beranda
            </Link>
            <span className="mx-2">/</span>
            <span className="font-semibold text-[#14532D]">Tentang</span>
          </nav>

          <h1 className="mt-3 max-w-3xl font-heading text-2xl font-bold leading-tight text-[#111827] sm:text-3xl lg:text-4xl">
            {about.title}
          </h1>
          <p className="mt-3 max-w-3xl text-xs leading-relaxed text-[#4B5563] sm:text-sm lg:text-base">
            {about.description}
          </p>
        </div>
      </section>

      <section className="mx-auto mt-10 max-w-7xl space-y-12 px-4 sm:px-6">
        {/* Visi & Misi */}
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="rounded-2xl bg-[#14532D] p-5 text-white sm:p-7 lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#D1FAE5]">
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Visi Lembaga</span>
            </div>
            <p className="mt-4 font-heading text-lg font-bold leading-relaxed sm:text-xl">
              {about.vision}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm sm:p-7 lg:col-span-7">
            <div className="flex items-center gap-2 text-[#14532D]">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-heading text-lg font-bold text-[#111827] sm:text-xl">
                Misi Studi Naskah &amp; Bahasa
              </h2>
            </div>

            <ul className="mt-4 space-y-3">
              {about.missions.map((mission, idx) => (
                <li key={idx} className="flex items-start gap-3 text-xs leading-relaxed text-[#4B5563] sm:text-sm">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#00A650]"
                    aria-hidden="true"
                  />
                  <span>{mission}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Tim & Dewan Keilmuan */}
        <div>
          <div className="mb-6 flex items-center gap-2.5">
            <Users className="h-5 w-5 text-[#14532D]" aria-hidden="true" />
            <h2 className="border-l-4 border-[#00A650] pl-3 font-heading text-lg font-bold text-[#111827] sm:text-xl lg:text-2xl">
              Tim &amp; Dewan Keilmuan
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {about.teamMembers.map((member, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#E5E7EB] bg-[#F4F7F5] p-5 sm:p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#14532D] font-heading text-base font-bold text-white sm:h-12 sm:w-12 sm:text-lg">
                  {member.name.charAt(0).toUpperCase()}
                </div>
                <h3 className="mt-3 font-heading text-base font-bold text-[#111827] sm:mt-4 sm:text-lg">
                  {member.name}
                </h3>
                <p className="mt-1 text-xs text-[#4B5563] sm:text-sm">{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
