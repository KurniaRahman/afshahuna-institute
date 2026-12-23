'use client';

import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Link2, Unlink, X } from 'lucide-react';

interface ModalTautanEditorProps {
  terbuka: boolean;
  urlAwal?: string;
  sedangEditTautan?: boolean;
  onTerapkan: (url: string, bukaTabBaru: boolean) => void;
  onHapusTautan?: () => void;
  onTutup: () => void;
}

export function ModalTautanEditor({
  terbuka,
  urlAwal = '',
  sedangEditTautan = false,
  onTerapkan,
  onHapusTautan,
  onTutup,
}: ModalTautanEditorProps) {
  const [urlInput, setUrlInput] = useState(urlAwal);
  const [bukaTabBaru, setBukaTabBaru] = useState(true);
  const [pesanError, setPesanError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!terbuka) return;
    setUrlInput(urlAwal || 'https://');
    setBukaTabBaru(true);
    setPesanError(null);

    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 20);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onTutup();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [terbuka, urlAwal, onTutup]);

  if (!terbuka) return null;

  const handleSubmitTautan = () => {
    const nilai = urlInput.trim();
    if (!nilai || nilai === 'https://' || nilai === 'http://') {
      setPesanError('Masukkan URL tautan yang lengkap (misal: https://afshahuna.id).');
      return;
    }

    const skemaValid =
      nilai.startsWith('https://') ||
      nilai.startsWith('http://') ||
      nilai.startsWith('/') ||
      nilai.startsWith('mailto:');

    if (!skemaValid) {
      setPesanError('URL harus diawali https://, http://, /, atau mailto:.');
      return;
    }

    onTerapkan(nilai, bukaTabBaru);
    onTutup();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-tautan-judul"
      onClick={onTutup}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#E5E7EB] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#D1FAE5] text-[#14532D]">
              <Link2 className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2
              id="modal-tautan-judul"
              className="font-heading text-base font-bold text-[#111827]"
            >
              {sedangEditTautan ? 'Sunting Tautan Naskah' : 'Sisipkan Tautan Naskah'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onTutup}
            aria-label="Tutup modal tautan"
            className="rounded-lg p-1.5 text-[#4B5563] transition-colors hover:bg-[#F4F7F5] hover:text-[#111827]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div>
            <label
              htmlFor="input-url-tautan-editor"
              className="block text-xs font-semibold text-[#111827]"
            >
              Alamat URL Tujuan
            </label>
            <input
              ref={inputRef}
              id="input-url-tautan-editor"
              type="text"
              value={urlInput}
              onChange={(event) => {
                setUrlInput(event.target.value);
                if (pesanError) setPesanError(null);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  handleSubmitTautan();
                }
              }}
              placeholder="https://contoh.com/referensi"
              className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
            />
            {pesanError && (
              <p className="mt-1.5 text-xs font-medium text-[#DC2626]">{pesanError}</p>
            )}
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-[#4B5563]">
            <input
              type="checkbox"
              checked={bukaTabBaru}
              onChange={(event) => setBukaTabBaru(event.target.checked)}
              className="h-4 w-4 rounded border-[#E5E7EB] text-[#14532D] focus:ring-[#14532D]"
            />
            <ExternalLink className="h-3.5 w-3.5 text-[#4B5563]" aria-hidden="true" />
            <span>Buka tautan di tab browser baru</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] bg-[#F4F7F5]/60 px-6 py-3.5">
          {sedangEditTautan && onHapusTautan ? (
            <button
              type="button"
              onClick={() => {
                onHapusTautan();
                onTutup();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DC2626]/30 bg-white px-3 py-2 text-xs font-semibold text-[#DC2626] transition-colors hover:bg-[#DC2626]/10"
            >
              <Unlink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hapus Tautan</span>
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTutup}
              className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#111827] transition-colors hover:bg-[#F4F7F5]"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSubmitTautan}
              className="rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0f3f22]"
            >
              Terapkan Tautan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
