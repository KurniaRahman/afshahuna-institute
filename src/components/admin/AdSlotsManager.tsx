'use client';

import { useActionState, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  ExternalLink,
  ImagePlus,
  Loader2,
  Megaphone,
  Plus,
  Power,
  Trash2,
} from 'lucide-react';
import {
  deleteAdSlotAction,
  saveAdSlotAction,
  toggleAdSlotActiveAction,
  type AdActionState,
} from '@/lib/actions/ads';
import { ModalKonfirmasi } from '@/components/ui/ModalKonfirmasi';
import {
  AD_PLACEMENT_LABELS,
  getAdScheduleStatus,
  type AdPlacement,
  type AdminAdSlotItem,
} from '@/lib/validation/ad';

interface AdSlotsManagerProps {
  adSlots: AdminAdSlotItem[];
}

const initialState: AdActionState = {};

function toDatetimeLocalValue(iso?: string): string {
  const d = iso ? new Date(iso) : new Date();
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
}

export function AdSlotsManager({ adSlots }: AdSlotsManagerProps) {
  const [editingAd, setEditingAd] = useState<AdminAdSlotItem | null>(null);
  const [iklanAkanDihapus, setIklanAkanDihapus] = useState<AdminAdSlotItem | null>(null);
  const boundAction = saveAdSlotAction.bind(null, editingAd?.id ?? null);
  const [formState, formAction, isPending] = useActionState(boundAction, initialState);

  const [desktopUrl, setDesktopUrl] = useState('');
  const [mobileUrl, setMobileUrl] = useState('');
  const [uploadingField, setUploadingField] = useState<'desktop' | 'mobile' | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<AdActionState | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const startEdit = (ad: AdminAdSlotItem) => {
    setEditingAd(ad);
    setDesktopUrl(ad.imageDesktopUrl);
    setMobileUrl(ad.imageMobileUrl ?? '');
    setUploadError(null);
  };

  const resetFormToCreate = () => {
    setEditingAd(null);
    setDesktopUrl('');
    setMobileUrl('');
    setUploadError(null);
  };

  const handleUpload = async (file: File | undefined, target: 'desktop' | 'mobile') => {
    if (!file) return;
    setUploadError(null);
    setUploadingField(target);

    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'ads');
      fd.append('prefix', `banner-${target}`);

      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const json = (await res.json()) as { publicUrl?: string; error?: string };
      if (!res.ok || !json.publicUrl) {
        setUploadError(json.error || 'Gagal mengunggah gambar banner.');
      } else if (target === 'desktop') {
        setDesktopUrl(json.publicUrl);
      } else {
        setMobileUrl(json.publicUrl);
      }
    } catch {
      setUploadError('Kesalahan jaringan saat mengunggah gambar banner.');
    } finally {
      setUploadingField(null);
    }
  };

  const handleToggle = async (ad: AdminAdSlotItem) => {
    setBusyId(ad.id);
    setFeedback(null);
    const res = await toggleAdSlotActiveAction(ad.id, !ad.isActive);
    setFeedback(res);
    setBusyId(null);
  };

  const handleKonfirmasiHapus = async () => {
    if (!iklanAkanDihapus) return;
    const target = iklanAkanDihapus;
    setBusyId(target.id);
    setFeedback(null);
    const res = await deleteAdSlotAction(target.id);
    setFeedback(res);
    setBusyId(null);
    setIklanAkanDihapus(null);
  };

  const defaultEndIso = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  return (
    <div className="space-y-6">
      {/* Form Tambah / Sunting Slot Iklan */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3">
          <div className="flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-[#14532D]" aria-hidden="true" />
            <h2 className="font-heading text-lg font-bold text-[#111827]">
              {editingAd ? `Sunting Banner: ${editingAd.title}` : 'Tambah Slot Banner Iklan Baru'}
            </h2>
          </div>

          {editingAd && (
            <button
              type="button"
              onClick={resetFormToCreate}
              className="rounded-lg border border-[#E5E7EB] px-3 py-1 text-xs font-semibold text-[#4B5563] hover:bg-[#F4F7F5]"
            >
              Batal Sunting (Buat Baru)
            </button>
          )}
        </div>

        <p className="mt-3 rounded-lg bg-[#F4F7F5] px-3 py-2 text-xs text-[#4B5563]">
          Penempatan dibatasi hanya pada <strong>home_middle</strong>,{' '}
          <strong>article_sidebar</strong>, dan <strong>article_bottom</strong>. Halaman Katalog Kelas, Kelas Intensif, Detail Program, dan Proofreading selalu bebas iklan.
        </p>

        {(formState.error || uploadError) && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 p-3 text-sm text-[#991b1b]">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
            <span>{formState.error || uploadError}</span>
          </div>
        )}

        {formState.success && formState.message && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#00A650]/30 bg-[#D1FAE5] p-3 text-sm text-[#14532D]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A650]" />
            <span>{formState.message}</span>
          </div>
        )}

        <form
          key={editingAd?.id ?? 'new'}
          action={formAction}
          className="mt-4 grid gap-4 sm:grid-cols-2"
        >
          <div>
            <label htmlFor="ad-title" className="block text-xs font-semibold text-[#111827]">
              Judul / Nama Kampanye Banner
            </label>
            <input
              id="ad-title"
              name="title"
              type="text"
              required
              defaultValue={editingAd?.title ?? ''}
              placeholder="Misal: Promo Kelas Bahasa Arab Batch 2027"
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
            />
          </div>

          <div>
            <label htmlFor="ad-placement" className="block text-xs font-semibold text-[#111827]">
              Zona Penempatan (Placement)
            </label>
            <select
              id="ad-placement"
              name="placement"
              defaultValue={editingAd?.placement ?? 'home_middle'}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
            >
              {(Object.keys(AD_PLACEMENT_LABELS) as AdPlacement[]).map((key) => (
                <option key={key} value={key}>
                  {AD_PLACEMENT_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ad-desktop" className="block text-xs font-semibold text-[#111827]">
              URL Gambar Desktop (Wajib, maks. 2 MB)
            </label>
            <div className="mt-1 flex gap-2">
              <input
                id="ad-desktop"
                name="imageDesktopUrl"
                type="text"
                required
                value={desktopUrl}
                onChange={(e) => setDesktopUrl(e.target.value)}
                placeholder="/uploads/ads/... atau https://..."
                className="flex-1 rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#14532D] px-3 py-2 text-xs font-semibold text-[#14532D] hover:bg-[#F4F7F5]">
                {uploadingField === 'desktop' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ImagePlus className="h-4 w-4" />
                )}
                <span>Unggah</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleUpload(e.target.files?.[0], 'desktop')}
                />
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="ad-mobile" className="block text-xs font-semibold text-[#111827]">
              URL Gambar Mobile (Opsional)
            </label>
            <div className="mt-1 flex gap-2">
              <input
                id="ad-mobile"
                name="imageMobileUrl"
                type="text"
                value={mobileUrl}
                onChange={(e) => setMobileUrl(e.target.value)}
                placeholder="Kosongkan untuk pakai gambar desktop"
                className="flex-1 rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#14532D] px-3 py-2 text-xs font-semibold text-[#14532D] hover:bg-[#F4F7F5]">
                {uploadingField === 'mobile' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ImagePlus className="h-4 w-4" />
                )}
                <span>Unggah</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleUpload(e.target.files?.[0], 'mobile')}
                />
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="ad-target" className="block text-xs font-semibold text-[#111827]">
              URL Tujuan (Target URL)
            </label>
            <input
              id="ad-target"
              name="targetUrl"
              type="text"
              required
              defaultValue={editingAd?.targetUrl ?? '/katalog-kelas'}
              placeholder="https://... atau /katalog-kelas"
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ad-start" className="block text-xs font-semibold text-[#111827]">
                Mulai Tayang
              </label>
              <input
                id="ad-start"
                name="startDate"
                type="datetime-local"
                required
                defaultValue={toDatetimeLocalValue(editingAd?.startDate)}
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-2.5 py-2 text-xs text-[#111827]"
              />
            </div>

            <div>
              <label htmlFor="ad-end" className="block text-xs font-semibold text-[#111827]">
                Selesai Tayang
              </label>
              <input
                id="ad-end"
                name="endDate"
                type="datetime-local"
                required
                defaultValue={toDatetimeLocalValue(editingAd?.endDate ?? defaultEndIso)}
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-2.5 py-2 text-xs text-[#111827]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2">
            <label className="flex items-center gap-2 text-sm font-medium text-[#111827]">
              <input
                type="checkbox"
                name="isActive"
                defaultChecked={editingAd?.isActive ?? true}
                className="h-4 w-4 rounded border-[#E5E7EB] text-[#14532D]"
              />
              <span>Aktifkan banner iklan ini</span>
            </label>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0f3f22] disabled:opacity-60"
            >
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              <span>{editingAd ? 'Simpan Perubahan Banner' : 'Simpan Slot Banner'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Tabel Daftar Slot Iklan */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <h2 className="font-heading text-lg font-bold text-[#111827]">
          Daftar Slot Banner Iklan ({adSlots.length})
        </h2>

        {feedback?.error && (
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 p-3 text-sm text-[#991b1b]">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
            <span>{feedback.error}</span>
          </div>
        )}
        {feedback?.success && feedback.message && (
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#00A650]/30 bg-[#D1FAE5] p-3 text-sm text-[#14532D]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A650]" />
            <span>{feedback.message}</span>
          </div>
        )}

        {adSlots.length === 0 ? (
          <p className="mt-4 text-sm text-[#4B5563]">
            Belum ada slot iklan yang dibuat. Saat tidak ada banner aktif, area iklan di Beranda dan Artikel akan menampilkan placeholder ADVERTISEMENT.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F4F7F5] text-xs uppercase text-[#4B5563]">
                  <th className="px-3 py-2.5">Kampanye &amp; Zona</th>
                  <th className="px-3 py-2.5">Jadwal Tayang</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {adSlots.map((ad) => {
                  const status = getAdScheduleStatus(ad);
                  const isBusy = busyId === ad.id;

                  const badgeMap = {
                    tayang: { label: 'Aktif Tayang', cls: 'bg-[#D1FAE5] text-[#14532D]' },
                    terjadwal: { label: 'Terjadwal', cls: 'bg-[#D97706]/15 text-[#D97706]' },
                    kedaluwarsa: { label: 'Kedaluwarsa', cls: 'bg-[#F4F7F5] text-[#4B5563]' },
                    nonaktif: { label: 'Nonaktif', cls: 'bg-[#DC2626]/10 text-[#DC2626]' },
                  };

                  return (
                    <tr key={ad.id}>
                      <td className="px-3 py-3">
                        <p className="font-semibold text-[#111827]">{ad.title}</p>
                        <p className="text-xs text-[#4B5563]">
                          {AD_PLACEMENT_LABELS[ad.placement]}
                        </p>
                        <a
                          href={ad.targetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#00A650] hover:underline"
                        >
                          <span className="truncate max-w-[220px]">{ad.targetUrl}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </td>

                      <td className="px-3 py-3 text-xs text-[#4B5563]">
                        <p>Mulai: {new Date(ad.startDate).toLocaleString('id-ID')}</p>
                        <p>Akhir: {new Date(ad.endDate).toLocaleString('id-ID')}</p>
                      </td>

                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeMap[status].cls}`}
                        >
                          {badgeMap[status].label}
                        </span>
                      </td>

                      <td className="px-3 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggle(ad)}
                            title={ad.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                            className="rounded-lg border border-[#E5E7EB] p-1.5 text-[#111827] hover:bg-[#F4F7F5]"
                          >
                            <Power
                              className={`h-4 w-4 ${ad.isActive ? 'text-[#00A650]' : 'text-[#4B5563]'}`}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => startEdit(ad)}
                            title="Sunting"
                            className="rounded-lg border border-[#E5E7EB] p-1.5 text-[#14532D] hover:bg-[#D1FAE5]"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setIklanAkanDihapus(ad)}
                            title="Hapus"
                            className="rounded-lg border border-[#E5E7EB] p-1.5 text-[#DC2626] hover:bg-[#DC2626]/10"
                          >
                            {isBusy ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ModalKonfirmasi
        terbuka={Boolean(iklanAkanDihapus)}
        judul="Hapus Banner Iklan"
        deskripsi="Slot banner iklan yang dihapus akan langsung hilang dari halaman publik. Lanjutkan penghapusan?"
        namaItem={iklanAkanDihapus?.title}
        labelKonfirmasi="Ya, Hapus Iklan"
        sedangMemproses={Boolean(iklanAkanDihapus && busyId === iklanAkanDihapus.id)}
        onKonfirmasi={handleKonfirmasiHapus}
        onTutup={() => setIklanAkanDihapus(null)}
      />
    </div>
  );
}
