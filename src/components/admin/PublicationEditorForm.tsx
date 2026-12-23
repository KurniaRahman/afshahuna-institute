'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  Loader2,
  RotateCcw,
  Save,
  Upload,
} from 'lucide-react';
import { RichTextEditor } from '@/components/admin/RichTextEditor';
import { PratinjauSampul } from '@/components/admin/media/PratinjauSampul';
import { useMediaPublikasi } from '@/components/admin/media/useMediaPublikasi';
import {
  saveArticleAction,
  type PublicationActionState,
} from '@/lib/actions/publications';
import { adminPath } from '@/lib/auth/admin-path';
import type { AdminArticleDetail } from '@/lib/data/publications';
import {
  BATAS_UKURAN_PDF_MB,
  validasiBerkasPdf,
} from '@/lib/supabase/storage-config';

interface PublicationEditorFormProps {
  article?: AdminArticleDetail | null;
  categories: Array<{ id: string; name: string; slug: string }>;
  tags: Array<{ id: string; name: string; slug: string }>;
  authors: Array<{ id: string; name: string; role: string }>;
  defaultAuthorId: string;
  justSaved?: boolean;
}

const initialState: PublicationActionState = {};

export function PublicationEditorForm({
  article,
  categories,
  tags,
  authors,
  defaultAuthorId,
  justSaved = false,
}: PublicationEditorFormProps) {
  const [state, setState] = useState<PublicationActionState>(initialState);
  const [sedangMenyimpan, startTransition] = useTransition();
  const [sedangUnggahMedia, setSedangUnggahMedia] = useState(false);
  const [resetTrigger, setResetTrigger] = useState(0);

  const {
    sampulTertunda,
    urlSampulTersimpan,
    urlPratinjauSampul,
    pilihBerkasSampul,
    ubahUrlSampulManual,
    hapusSampul,
    tambahFotoNaskahTertunda,
    hapusFotoNaskah,
    unggahSemuaMediaSaatSubmit,
    resetSemuaMedia,
  } = useMediaPublikasi({
    urlSampulAwal: article?.coverImageUrl ?? '',
    kontenHtmlAwal: article?.content ?? '',
  });

  const [pdfUrl, setPdfUrl] = useState(article?.pdfUrl ?? '');
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  const isPending = sedangUnggahMedia || sedangMenyimpan;

  const handlePilihSampul = (berkas: File) => {
    setUploadError(null);
    setUploadSuccess(null);
    const hasil = pilihBerkasSampul(berkas);
    if (!hasil.berhasil && hasil.pesanError) {
      setUploadError(hasil.pesanError);
    }
  };

  const handleUploadPdf = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    setUploadSuccess(null);

    const pesanError = validasiBerkasPdf(file);
    if (pesanError) {
      setUploadError(pesanError);
      return;
    }

    setUploadingPdf(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'pdfs');
      fd.append('prefix', 'kajian');

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: fd,
      });
      const json = (await res.json()) as { publicUrl?: string; error?: string; provider?: string };
      if (!res.ok || !json.publicUrl) {
        setUploadError(json.error || 'Gagal mengunggah berkas PDF.');
      } else {
        setPdfUrl(json.publicUrl);
        setUploadSuccess(
          `PDF kajian berhasil diunggah (${json.provider === 'supabase' ? 'Supabase CDN' : 'Storage Lokal'}).`
        );
      }
    } catch {
      setUploadError('Terjadi kesalahan jaringan saat mengunggah berkas PDF.');
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleSimpanPublikasi = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setState(initialState);
    setUploadError(null);
    setUploadSuccess(null);

    const formElement = event.currentTarget;
    const formData = new FormData(formElement);
    const kontenSaatIni = String(formData.get('content') || '');

    setSedangUnggahMedia(true);
    try {
      const hasilMedia = await unggahSemuaMediaSaatSubmit(kontenSaatIni);
      formData.set('coverImageUrl', hasilMedia.urlSampulFinal);
      formData.set('content', hasilMedia.kontenFinal);
      formData.set('objekBaruTerunggah', JSON.stringify(hasilMedia.objekBaruTerunggah));
      formData.set('mediaDitandaiHapus', JSON.stringify(hasilMedia.mediaDitandaiHapusFinal));

      startTransition(async () => {
        const hasilAksi = await saveArticleAction(article?.id ?? null, initialState, formData);
        if (hasilAksi?.error) {
          setState(hasilAksi);
        }
      });
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Gagal mengunggah media ke Supabase Storage.'
      );
    } finally {
      setSedangUnggahMedia(false);
    }
  };

  const handleResetForm = () => {
    resetSemuaMedia();
    setPdfUrl(article?.pdfUrl ?? '');
    setUploadError(null);
    setUploadSuccess(null);
    setState(initialState);
    setResetTrigger((prev) => prev + 1);
  };

  return (
    <form onSubmit={handleSimpanPublikasi} onReset={handleResetForm} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={adminPath('/publikasi')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5563] hover:text-[#14532D]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Daftar Publikasi</span>
        </Link>

        {article?.slug && article.status === 'published' && (
          <Link
            href={`/${article.type === 'esai' ? 'esai' : 'artikel'}/${article.slug}`}
            target="_blank"
            className="text-xs font-semibold text-[#00A650] hover:underline"
          >
            Buka Halaman Publik &rarr;
          </Link>
        )}
      </div>

      {justSaved && !state.error && (
        <div className="flex items-center gap-2 rounded-lg border border-[#00A650]/30 bg-[#D1FAE5] p-3 text-sm text-[#14532D]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A650]" />
          <span>Publikasi berhasil disimpan dan cache halaman terkait telah diperbarui.</span>
        </div>
      )}

      {(state.error || uploadError) && (
        <div className="flex items-center gap-2 rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 p-3 text-sm text-[#991b1b]">
          <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
          <span>{state.error || uploadError}</span>
        </div>
      )}

      {uploadSuccess && (
        <div className="flex items-center gap-2 rounded-lg border border-[#00A650]/30 bg-[#D1FAE5] p-3 text-sm text-[#14532D]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A650]" />
          <span>{uploadSuccess}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Kolom Utama Editor */}
        <div className="space-y-6 lg:col-span-8">
          <div className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="type" className="block text-xs font-semibold text-[#111827]">
                  Tipe Publikasi
                </label>
                <select
                  id="type"
                  name="type"
                  defaultValue={article?.type ?? 'artikel'}
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
                >
                  <option value="artikel">Artikel (Berita &amp; Kajian Naskah)</option>
                  <option value="esai">Esai (Opini &amp; Refleksi)</option>
                </select>
              </div>

              <div>
                <label htmlFor="categoryId" className="block text-xs font-semibold text-[#111827]">
                  Kategori Publikasi
                </label>
                <select
                  id="categoryId"
                  name="categoryId"
                  required
                  defaultValue={article?.categoryId ?? categories[0]?.id ?? ''}
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="title" className="block text-xs font-semibold text-[#111827]">
                Judul Naskah
              </label>
              <input
                id="title"
                name="title"
                type="text"
                required
                defaultValue={article?.title ?? ''}
                placeholder="Masukkan judul kajian, berita, atau esai..."
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2 text-sm font-medium text-[#111827] focus:border-[#14532D] focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="slug" className="block text-xs font-semibold text-[#111827]">
                  Slug URL (Opsional — otomatis dari judul)
                </label>
                <input
                  id="slug"
                  name="slug"
                  type="text"
                  defaultValue={article?.slug ?? ''}
                  placeholder="judul-kajian-naskah"
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="readingTimeMinutes"
                  className="block text-xs font-semibold text-[#111827]"
                >
                  Estimasi Baca (Menit)
                </label>
                <input
                  id="readingTimeMinutes"
                  name="readingTimeMinutes"
                  type="number"
                  min={1}
                  max={180}
                  defaultValue={article?.readingTimeMinutes ?? ''}
                  placeholder="Otomatis"
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="excerpt" className="block text-xs font-semibold text-[#111827]">
                Ringkasan / Excerpt (untuk Kartu &amp; Meta SEO)
              </label>
              <textarea
                id="excerpt"
                name="excerpt"
                rows={3}
                required
                defaultValue={article?.excerpt ?? ''}
                placeholder="Ringkasan singkat 1–3 kalimat mengenai pokok bahasan naskah..."
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                Isi Naskah (Mendukung HTML &amp; Blok Kutipan Arab RTL)
              </label>
              <RichTextEditor
                name="content"
                defaultValue={article?.content ?? ''}
                onTambahFotoNaskah={tambahFotoNaskahTertunda}
                onHapusFotoNaskah={hapusFotoNaskah}
                resetTrigger={resetTrigger}
              />
            </div>
          </div>

          {/* Metadata Kajian Naskah */}
          <div className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
            <h2 className="font-heading text-base font-bold text-[#111827]">
              Metadata Kajian Naskah &amp; Lampiran PDF (Opsional)
            </h2>

            <div>
              <label htmlFor="abstract" className="block text-xs font-semibold text-[#111827]">
                Abstrak Kajian
              </label>
              <textarea
                id="abstract"
                name="abstract"
                rows={3}
                defaultValue={article?.abstract ?? ''}
                placeholder="Kosongkan jika bukan kajian naskah akademik..."
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
              />
            </div>

            <div>
              <label
                htmlFor="referencesText"
                className="block text-xs font-semibold text-[#111827]"
              >
                Daftar Pustaka / Referensi
              </label>
              <textarea
                id="referencesText"
                name="referencesText"
                rows={4}
                defaultValue={article?.referencesText ?? ''}
                placeholder="1. Al-Suyuthi, Jalal al-Din. Al-Itqan fi Ulum al-Qur'an..."
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
              />
            </div>

            <div>
              <label htmlFor="pdfUrl" className="block text-xs font-semibold text-[#111827]">
                File PDF Kajian Lengkap (Maks. {BATAS_UKURAN_PDF_MB} MB)
              </label>
              <div className="mt-1 flex flex-col gap-2 sm:flex-row">
                <input
                  id="pdfUrl"
                  name="pdfUrl"
                  type="text"
                  value={pdfUrl}
                  onChange={(e) => setPdfUrl(e.target.value)}
                  placeholder="https://... atau unggah berkas .pdf"
                  className="flex-1 rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
                />
                <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#14532D] px-3.5 py-2 text-xs font-semibold text-[#14532D] hover:bg-[#F4F7F5]">
                  {uploadingPdf ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  <span>{uploadingPdf ? 'Mengunggah...' : 'Unggah PDF'}</span>
                  <input
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={(e) => handleUploadPdf(e.target.files?.[0])}
                  />
                </label>
              </div>
              {pdfUrl && (
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[#00A650]">
                  <FileText className="h-3.5 w-3.5" />
                  <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="underline">
                    Lihat / Unduh PDF Terpasang
                  </a>
                </p>
              )}
            </div>
          </div>

          {/* Metadata Berita Aktual & Kontributor Eksternal */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
              <h2 className="font-heading text-sm font-bold text-[#111827]">
                Metadata Berita Aktual (Opsional)
              </h2>
              <div>
                <label htmlFor="eventDate" className="block text-xs font-semibold text-[#111827]">
                  Tanggal Peristiwa
                </label>
                <input
                  id="eventDate"
                  name="eventDate"
                  type="date"
                  defaultValue={article?.eventDate ?? ''}
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
                />
              </div>
              <div>
                <label
                  htmlFor="eventLocation"
                  className="block text-xs font-semibold text-[#111827]"
                >
                  Lokasi Peristiwa
                </label>
                <input
                  id="eventLocation"
                  name="eventLocation"
                  type="text"
                  defaultValue={article?.eventLocation ?? ''}
                  placeholder="Misal: Yogyakarta"
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
                />
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
              <h2 className="font-heading text-sm font-bold text-[#111827]">
                Kontributor Eksternal via Email (Opsional)
              </h2>
              <div>
                <label
                  htmlFor="guestAuthorName"
                  className="block text-xs font-semibold text-[#111827]"
                >
                  Nama Penulis Asli
                </label>
                <input
                  id="guestAuthorName"
                  name="guestAuthorName"
                  type="text"
                  defaultValue={article?.guestAuthorName ?? ''}
                  placeholder="Kosongkan jika ditulis redaksi"
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
                />
              </div>
              <div>
                <label
                  htmlFor="guestAuthorAffiliation"
                  className="block text-xs font-semibold text-[#111827]"
                >
                  Afiliasi / Lembaga Penulis
                </label>
                <input
                  id="guestAuthorAffiliation"
                  name="guestAuthorAffiliation"
                  type="text"
                  defaultValue={article?.guestAuthorAffiliation ?? ''}
                  placeholder="Misal: UIN Sunan Kalijaga"
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Pengaturan Publikasi */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
            <h2 className="font-heading text-base font-bold text-[#111827]">
              Status &amp; Kurasi
            </h2>

            <div>
              <label htmlFor="status" className="block text-xs font-semibold text-[#111827]">
                Status Publikasi
              </label>
              <select
                id="status"
                name="status"
                defaultValue={article?.status ?? 'draft'}
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm font-medium text-[#111827]"
              >
                <option value="draft">Draft</option>
                <option value="review">Review (Menunggu Sunting)</option>
                <option value="published">Published (Tayang Publik)</option>
              </select>
            </div>

            <div>
              <label htmlFor="authorId" className="block text-xs font-semibold text-[#111827]">
                Redaktur Penginput / Penulis Internal
              </label>
              <select
                id="authorId"
                name="authorId"
                defaultValue={article?.authorId ?? defaultAuthorId}
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
              >
                {authors.map((author) => (
                  <option key={author.id} value={author.id}>
                    {author.name} ({author.role})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5 border-t border-[#E5E7EB] pt-3">
              <label className="flex items-center gap-2.5 text-sm text-[#111827]">
                <input
                  type="checkbox"
                  name="isHeadline"
                  defaultChecked={article?.isHeadline ?? false}
                  className="h-4 w-4 rounded border-[#E5E7EB] text-[#14532D] focus:ring-[#14532D]"
                />
                <span>Tampilkan di Hero Headline Slider</span>
              </label>

              <label className="flex items-center gap-2.5 text-sm text-[#111827]">
                <input
                  type="checkbox"
                  name="isEditorsPick"
                  defaultChecked={article?.isEditorsPick ?? false}
                  className="h-4 w-4 rounded border-[#E5E7EB] text-[#14532D] focus:ring-[#14532D]"
                />
                <span>Tandai sebagai Pilihan Redaksi</span>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0f3f22] disabled:opacity-60"
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                <span>
                  {sedangUnggahMedia
                    ? 'Mengunggah Media...'
                    : article
                      ? 'Simpan Perubahan'
                      : 'Simpan Naskah'}
                </span>
              </button>

              <button
                type="reset"
                disabled={isPending}
                title="Reset perubahan form & media"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-xs font-semibold text-[#4B5563] transition-colors hover:bg-[#F4F7F5] disabled:opacity-60"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Gambar Sampul */}
          <PratinjauSampul
            urlPratinjau={urlPratinjauSampul}
            urlTersimpan={urlSampulTersimpan}
            sampulTertunda={sampulTertunda}
            onPilihBerkas={handlePilihSampul}
            onUbahUrlManual={ubahUrlSampulManual}
            onHapusSampul={hapusSampul}
          />

          {/* Tag Topik */}
          <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-bold text-[#111827]">Tag Topik</h2>
              <Link
                href={adminPath('/kategori-tag')}
                className="text-xs font-semibold text-[#00A650] hover:underline"
              >
                Kelola Tag
              </Link>
            </div>

            {tags.length === 0 ? (
              <p className="text-xs text-[#4B5563]">Belum ada tag tersedia.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <label
                    key={tag.id}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F4F7F5] px-2.5 py-1.5 text-xs font-medium text-[#111827]"
                  >
                    <input
                      type="checkbox"
                      name="tagIds"
                      value={tag.id}
                      defaultChecked={article?.tagIds.includes(tag.id) ?? false}
                      className="rounded border-[#E5E7EB] text-[#14532D]"
                    />
                    <span>#{tag.name}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </form>
  );
}
