import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { LoginForm } from '@/components/admin/LoginForm';
import { adminPath } from '@/lib/auth/admin-path';
import { getCurrentSession } from '@/lib/auth/server';

export const dynamic = 'force-dynamic';

interface AdminLoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  const session = await getCurrentSession();
  if (session) {
    redirect(adminPath('/'));
  }

  const { next } = await searchParams;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F4F7F5] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#E5E7EB] bg-white p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <Image
            src="/logo_only.jpeg"
            alt="Logo Afshahuna Institute"
            width={56}
            height={56}
            className="h-14 w-14 rounded-xl border border-[#E5E7EB] object-cover"
          />
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#D1FAE5] px-3 py-1 text-xs font-semibold text-[#14532D]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Portal Internal CMS
          </span>
          <h1 className="mt-3 font-heading text-2xl font-bold text-[#111827]">
            Masuk Redaksi &amp; Admin
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Afshahuna Institute — Kelola publikasi, program kelas, dan pendaftaran.
          </p>
        </div>

        <LoginForm nextPath={next} />

        <div className="mt-6 border-t border-[#E5E7EB] pt-4 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] hover:text-[#14532D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Situs Publik</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
