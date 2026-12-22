'use client';

import { useActionState, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ImagePlus,
  Loader2,
  MapPin,
  Save,
} from 'lucide-react';
import { RichTextEditor } from '@/components/admin/RichTextEditor';
import { saveProgramAction, type ProgramActionState } from '@/lib/actions/programs';
import { adminPath } from '@/lib/auth/admin-path';
import type { AdminProgramDetail, DeliveryMode, ProgramGroup } from '@/lib/data/programs';
import type { CategoryItem } from '@/lib/data/taxonomy';

interface ProgramEditorFormProps {
  program?: AdminProgramDetail | null;
  categories: CategoryItem[];
  justSaved?: boolean;
}

const initialState: ProgramActionState = {};

export function ProgramEditorForm({
  program,
  categories,
  justSaved = false,
}: ProgramEditorFormProps) {
  const boundAction = saveProgramAction.bind(null, program?.id ?? null);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);

  const [groupType, setGroupType] = useState<ProgramGroup>(
    program?.groupType ?? 'katalog_kelas'
  );
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>(
    program?.deliveryMode ?? 'online'
  );
  const [posterUrl, setPosterUrl] = useState(program?.posterUrl ?? '');
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.module === groupType),
    [categories, groupType]
  );

  const requiresOfflineLocation = deliveryMode === 'offline' || deliveryMode === 'hybrid';

  const handlePosterUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    setUploadingPoster(true);

    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'posters');
      fd.append('prefix', 'poster');

      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const json = (await res.json()) as { publicUrl?: string; error?: string };
      if (!res.ok || !json.publicUrl) {
        setUploadError(json.error || 'Gagal mengunggah poster kelas.');
      } else {
        setPosterUrl(json.publicUrl);
      }
    } catch {
      setUploadError('Terjadi kesalahan jaringan saat mengunggah poster.');
    } finally {
      setUploadingPoster(false);
    }
  };

  return (
    <form action={formAction} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={adminPath('/program')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5563] hover:text-[#14532D]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Daftar Program</span>
        </Link>

        {program?.slug && (
          <Link
            href={`/program/${program.slug}`}
            target="_blank"
            className="text-xs font-semibold text-[#00A650] hover:underline"
          >
            Lihat Halaman Program &rarr;
          </Link>
        )}
      </div>

      {justSaved && !state.error && (
        <div className="flex items-center gap-2 rounded-lg border border-[#00A650]/30 bg-[#D1FAE5] p-3 text-sm text-[#14532D]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A650]" />
          <span>Data program berhasil disimpan dan cache katalog telah diperbarui.</span>
        </div>
      )}

      {(state.error || uploadError) && (
        <div className="flex items-center gap-2 rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 p-3 text-sm text-[#991b1b]">
          <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
          <span>{state.error || uploadError}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Kolom Utama */}
        <div className="space-y-6 lg:col-span-8">
          <div className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="groupType" className="block text-xs font-semibold text-[#111827]">
                  Kelompok Program
                </label>
                <select
                  id="groupType"
                  name="groupType"
                  value={groupType}
                  onChange={(e) => setGroupType(e.target.value as ProgramGroup)}
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
                >
                  <option value="katalog_kelas">Katalog Kelas</option>
                  <option value="kelas_intensif">Kelas Intensif</option>
                </select>
              </div>

              <div>
                <label htmlFor="categoryId" className="block text-xs font-semibold text-[#111827]">
                  Kategori / Sub-Kategori
                </label>
                <select
                  id="categoryId"
                  name="categoryId"
                  required
                  defaultValue={program?.categoryId ?? filteredCategories[0]?.id ?? ''}
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
                >
                  {filteredCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {'— '.repeat(cat.depth - 1)}
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="title" className="block text-xs font-semibold text-[#111827]">
                Nama Program / Kelas
              </label>
              <input
                id="title"
                name="title"
                type="text"
                required
                defaultValue={program?.title ?? ''}
                placeholder="Misal: Bahasa Arab Dasar & Nahwu Shorof Terapan"
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2 text-sm font-medium text-[#111827] focus:border-[#14532D] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="slug" className="block text-xs font-semibold text-[#111827]">
                Slug URL (Opsional — otomatis dari judul)
              </label>
              <input
                id="slug"
                name="slug"
                type="text"
                defaultValue={program?.slug ?? ''}
                placeholder="bahasa-arab-dasar-turats"
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="summary" className="block text-xs font-semibold text-[#111827]">
                Ringkasan Singkat (untuk Kartu Katalog)
              </label>
              <textarea
                id="summary"
                name="summary"
                rows={2}
                required
                defaultValue={program?.summary ?? ''}
                placeholder="Penjelasan singkat 1–2 kalimat mengenai manfaat dan target peserta program..."
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                Deskripsi Lengkap Program (Visual WYSIWYG)
              </label>
              <RichTextEditor name="description" defaultValue={program?.description ?? ''} />
            </div>

            <div>
              <label htmlFor="syllabus" className="block text-xs font-semibold text-[#111827]">
                Rincian Silabus / Materi (1 baris per topik/pertemuan)
              </label>
              <textarea
                id="syllabus"
                name="syllabus"
                rows={5}
                defaultValue={program?.syllabus ?? ''}
                placeholder={
                  'Pertemuan 1: Pengenalan Struktur Kalimat Nominal (Jumlah Ismiyyah)\nPertemuan 2: Analisis Jumlah Fi’liyyah & Fa’il\nPertemuan 3: Praktik Membaca Teks Turats Tanpa Harakat'
                }
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
              />
            </div>
          </div>

          {/* Metode Pelaksanaan, Lokasi & Pengajar */}
          <div className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
            <h2 className="font-heading text-base font-bold text-[#111827]">
              Metode Pelaksanaan (Online / Offline), Jadwal &amp; Pengajar
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="deliveryMode" className="block text-xs font-semibold text-[#111827]">
                  Metode Pelaksanaan
                </label>
                <select
                  id="deliveryMode"
                  name="deliveryMode"
                  value={deliveryMode}
                  onChange={(e) => setDeliveryMode(e.target.value as DeliveryMode)}
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm font-medium text-[#111827]"
                >
                  <option value="online">Online (Daring)</option>
                  <option value="offline">Offline (Tatap Muka — Wajib Lokasi)</option>
                  <option value="hybrid">Hybrid (Online &amp; Offline — Wajib Lokasi)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="offlineLocation"
                  className="flex items-center gap-1 text-xs font-semibold text-[#111827]"
                >
                  <MapPin
                    className={`h-3.5 w-3.5 ${requiresOfflineLocation ? 'text-[#D97706]' : 'text-[#4B5563]'}`}
                  />
                  <span>
                    Lokasi Pelaksanaan {requiresOfflineLocation ? '(Wajib diisi)' : '(Opsional)'}
                  </span>
                </label>
                <input
                  id="offlineLocation"
                  name="offlineLocation"
                  type="text"
                  required={requiresOfflineLocation}
                  defaultValue={program?.offlineLocation ?? ''}
                  placeholder={
                    requiresOfflineLocation
                      ? 'Misal: Sekretariat Afshahuna, Yogyakarta'
                      : 'Kosongkan jika khusus Online'
                  }
                  className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm text-[#111827] focus:outline-none ${
                    requiresOfflineLocation
                      ? 'border-[#D97706] bg-[#D97706]/5 focus:border-[#D97706]'
                      : 'border-[#E5E7EB] focus:border-[#14532D]'
                  }`}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="instructorName"
                  className="block text-xs font-semibold text-[#111827]"
                >
                  Nama Pengajar / Pembimbing
                </label>
                <input
                  id="instructorName"
                  name="instructorName"
                  type="text"
                  required
                  defaultValue={program?.instructorName ?? ''}
                  placeholder="Ust. Ahmad Fauzi, M.A."
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
                />
              </div>

              <div>
                <label
                  htmlFor="instructorTitle"
                  className="block text-xs font-semibold text-[#111827]"
                >
                  Gelar / Kredensial (Opsional)
                </label>
                <input
                  id="instructorTitle"
                  name="instructorTitle"
                  type="text"
                  defaultValue={program?.instructorTitle ?? ''}
                  placeholder="Peneliti Turats & Dosen PBA"
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
                />
              </div>

              <div>
                <label
                  htmlFor="scheduleInfo"
                  className="block text-xs font-semibold text-[#111827]"
                >
                  Jadwal Pelaksanaan
                </label>
                <input
                  id="scheduleInfo"
                  name="scheduleInfo"
                  type="text"
                  required
                  defaultValue={program?.scheduleInfo ?? ''}
                  placeholder="Setiap Sabtu, 09.00–11.00 WIB"
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Biaya, Status & Poster */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
            <h2 className="font-heading text-base font-bold text-[#111827]">
              Biaya &amp; Status Pendaftaran
            </h2>

            <div>
              <label htmlFor="price" className="block text-xs font-semibold text-[#111827]">
                Harga Normal (IDR)
              </label>
              <input
                id="price"
                name="price"
                type="number"
                min={0}
                required
                defaultValue={program?.price ?? 250000}
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
              />
            </div>

            <div>
              <label htmlFor="discountPrice" className="block text-xs font-semibold text-[#111827]">
                Harga Diskon (Opsional — harus &lt; harga normal)
              </label>
              <input
                id="discountPrice"
                name="discountPrice"
                type="number"
                min={0}
                defaultValue={program?.discountPrice ?? ''}
                placeholder="Kosongkan jika tidak ada promo"
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
              />
            </div>

            <div>
              <label htmlFor="badgeLabel" className="block text-xs font-semibold text-[#111827]">
                Label Badge Promo (Opsional)
              </label>
              <input
                id="badgeLabel"
                name="badgeLabel"
                type="text"
                defaultValue={program?.badgeLabel ?? ''}
                placeholder="Promo / Kuota Terbatas / Best Seller"
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
              />
            </div>

            <div>
              <label
                htmlFor="registrationStatus"
                className="block text-xs font-semibold text-[#111827]"
              >
                Status Pendaftaran
              </label>
              <select
                id="registrationStatus"
                name="registrationStatus"
                defaultValue={program?.registrationStatus ?? 'open'}
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm font-medium text-[#111827]"
              >
                <option value="open">Dibuka (Open)</option>
                <option value="limited">Kuota Terbatas (Limited)</option>
                <option value="closed">Ditutup (Closed)</option>
              </select>
            </div>

            <label className="flex items-center gap-2.5 border-t border-[#E5E7EB] pt-3 text-sm text-[#111827]">
              <input
                type="checkbox"
                name="isFeatured"
                defaultChecked={program?.isFeatured ?? false}
                className="h-4 w-4 rounded border-[#E5E7EB] text-[#14532D]"
              />
              <span>Tampilkan di Sorotan Beranda</span>
            </label>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0f3f22] disabled:opacity-60"
            >
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{program ? 'Simpan Perubahan' : 'Simpan Program'}</span>
            </button>
          </div>

          <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
            <h2 className="font-heading text-base font-bold text-[#111827]">
              Poster Program 16:9 (Maks. 2 MB)
            </h2>

            <input
              name="posterUrl"
              type="text"
              value={posterUrl}
              onChange={(e) => setPosterUrl(e.target.value)}
              placeholder="URL poster atau unggah JPG/PNG/WebP"
              className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs text-[#111827]"
            />

            <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#14532D] bg-[#F4F7F5] px-3 py-2 text-xs font-semibold text-[#14532D] hover:bg-[#D1FAE5]">
              {uploadingPoster ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ImagePlus className="h-4 w-4" />
              )}
              <span>{uploadingPoster ? 'Mengunggah Poster...' : 'Unggah Poster 16:9'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handlePosterUpload(e.target.files?.[0])}
              />
            </label>

            {posterUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={posterUrl}
                alt="Pratinjau poster program"
                className="aspect-video w-full rounded-lg border border-[#E5E7EB] object-cover"
              />
            )}
          </div>
        </aside>
      </div>
    </form>
  );
}
