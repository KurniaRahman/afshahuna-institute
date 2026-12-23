'use client';

import { useEffect } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';

interface ModalKonfirmasiProps {
  terbuka: boolean;
  judul: string;
  deskripsi: string;
  namaItem?: string;
  labelKonfirmasi?: string;
  labelBatal?: string;
  varian?: 'bahaya' | 'utama';
  sedangMemproses?: boolean;
  onKonfirmasi: () => void | Promise<void>;
  onTutup: () => void;
}

export function ModalKonfirmasi({
  terbuka,
  judul,
  deskripsi,
  namaItem,
  labelKonfirmasi = 'Ya, Hapus',
  labelBatal = 'Batal',
  varian = 'bahaya',
  sedangMemproses = false,
  onKonfirmasi,
  onTutup,
}: ModalKonfirmasiProps) {
  useEffect(() => {
    if (!terbuka) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !sedangMemproses) {
        onTutup();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [terbuka, sedangMemproses, onTutup]);

  if (!terbuka) return null;

  const adalahBahaya = varian === 'bahaya';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-konfirmasi-judul"
      onClick={() => {
        if (!sedangMemproses) onTutup();
      }}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E5E7EB] px-6 py-4">
          <div className="flex items-center gap-3">
            <div
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                adalahBahaya ? 'bg-[#DC2626]/10 text-[#DC2626]' : 'bg-[#D1FAE5] text-[#14532D]'
              }`}
            >
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2
              id="modal-konfirmasi-judul"
              className="font-heading text-base font-bold text-[#111827]"
            >
              {judul}
            </h2>
          </div>

          <button
            type="button"
            disabled={sedangMemproses}
            onClick={onTutup}
            aria-label="Tutup modal"
            className="rounded-lg p-1.5 text-[#4B5563] transition-colors hover:bg-[#F4F7F5] hover:text-[#111827] disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-3 px-6 py-5">
          <p className="text-sm leading-relaxed text-[#4B5563]">{deskripsi}</p>
          {namaItem && (
            <div className="rounded-lg border border-[#E5E7EB] bg-[#F4F7F5] px-3.5 py-2.5 text-sm font-semibold text-[#111827]">
              &ldquo;{namaItem}&rdquo;
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#E5E7EB] bg-[#F4F7F5]/60 px-6 py-3.5">
          <button
            type="button"
            disabled={sedangMemproses}
            onClick={onTutup}
            className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#111827] transition-colors hover:bg-[#F4F7F5] disabled:opacity-50"
          >
            {labelBatal}
          </button>
          <button
            type="button"
            disabled={sedangMemproses}
            onClick={onKonfirmasi}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-white transition-colors disabled:opacity-60 ${
              adalahBahaya
                ? 'bg-[#DC2626] hover:bg-[#b91c1c]'
                : 'bg-[#14532D] hover:bg-[#0f3f22]'
            }`}
          >
            {sedangMemproses && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{sedangMemproses ? 'Memproses...' : labelKonfirmasi}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
