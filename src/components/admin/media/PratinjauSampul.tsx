'use client';

import { useRef } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { BATAS_UKURAN_GAMBAR_MB } from '@/lib/supabase/storage-config';
import type { BerkasMediaTertunda } from './useMediaPublikasi';

interface PratinjauSampulProps {
  urlPratinjau: string;
  urlTersimpan: string;
  sampulTertunda: BerkasMediaTertunda | null;
  onPilihBerkas: (berkas: File) => void;
  onUbahUrlManual: (urlBaru: string) => void;
  onHapusSampul: () => void;
}

export function PratinjauSampul({
  urlPratinjau,
  urlTersimpan,
  sampulTertunda,
  onPilihBerkas,
  onUbahUrlManual,
  onHapusSampul,
}: PratinjauSampulProps) {
  const inputBerkasRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
      <h2 className="font-heading text-base font-bold text-[#111827]">
        Gambar Sampul (Maks. {BATAS_UKURAN_GAMBAR_MB} MB)
      </h2>

      <input
        type="text"
        value={sampulTertunda ? sampulTertunda.namaBerkas : urlTersimpan}
        readOnly={Boolean(sampulTertunda)}
        onChange={(e) => onUbahUrlManual(e.target.value)}
        placeholder="URL sampul atau pilih JPG/PNG/WebP"
        className={`w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs text-[#111827] ${
          sampulTertunda ? 'bg-[#F4F7F5] font-medium text-[#14532D]' : 'bg-white'
        }`}
      />

      <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#14532D] bg-[#F4F7F5] px-3 py-2 text-xs font-semibold text-[#14532D] transition-colors hover:bg-[#D1FAE5]">
        <ImagePlus className="h-4 w-4" aria-hidden="true" />
        <span>{urlPratinjau ? 'Ganti Gambar Sampul' : 'Pilih Gambar Sampul'}</span>
        <input
          ref={inputBerkasRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const berkas = e.target.files?.[0];
            if (berkas) {
              onPilihBerkas(berkas);
            }
            if (inputBerkasRef.current) {
              inputBerkasRef.current.value = '';
            }
          }}
        />
      </label>

      {urlPratinjau && (
        <div className="space-y-1.5">
          <div className="relative overflow-hidden rounded-lg border border-[#E5E7EB]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={urlPratinjau}
              alt="Pratinjau gambar sampul"
              className="aspect-video w-full object-cover"
            />
            <button
              type="button"
              onClick={onHapusSampul}
              aria-label="Hapus gambar sampul"
              title="Hapus gambar sampul"
              className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#111827]/80 text-white shadow-sm transition-colors hover:bg-[#DC2626]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {sampulTertunda && (
            <p className="text-[11px] font-medium text-[#14532D]">
              Pratinjau lokal — akan diunggah saat naskah disimpan.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
