import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-6 py-20 text-center">
      <span className="rounded-full bg-[#D1FAE5] px-3 py-1 text-xs font-semibold text-[#14532D]">
        404 — Halaman Tidak Ditemukan
      </span>
      <h1 className="mt-4 font-heading text-3xl font-bold text-[#111827]">
        Konten Belum Tersedia
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
        Halaman yang Anda tuju mungkin sedang dalam tahap pengembangan atau tautan telah berubah.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-lg bg-[#14532D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0f3f22]"
      >
        Kembali ke Beranda
      </Link>
    </main>
  );
}
