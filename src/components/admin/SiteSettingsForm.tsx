'use client';

import { useActionState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Save } from 'lucide-react';
import {
  saveGlobalSettingsAction,
  type SettingsActionState,
} from '@/lib/actions/settings';
import type { AnnouncementBarSettings, GeneralSettings } from '@/lib/data/site';

interface SiteSettingsFormProps {
  general: GeneralSettings;
  announcement: AnnouncementBarSettings;
}

const initialState: SettingsActionState = {};

export function SiteSettingsForm({ general, announcement }: SiteSettingsFormProps) {
  const [state, formAction, isPending] = useActionState(
    saveGlobalSettingsAction,
    initialState
  );

  return (
    <form action={formAction} className="space-y-6">
      {state.error && (
        <div className="flex items-center gap-2 rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 p-3 text-sm text-[#991b1b]">
          <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
          <span>{state.error}</span>
        </div>
      )}

      {state.success && state.message && (
        <div className="flex items-center gap-2 rounded-lg border border-[#00A650]/30 bg-[#D1FAE5] p-3 text-sm text-[#14532D]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A650]" />
          <span>{state.message}</span>
        </div>
      )}

      {/* Identitas & Kontak Utama */}
      <section className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <h2 className="border-b border-[#E5E7EB] pb-3 font-heading text-lg font-bold text-[#111827]">
          Identitas Situs &amp; Kontak Resmi
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="siteName" className="block text-xs font-semibold text-[#111827]">
              Nama Lembaga / Situs
            </label>
            <input
              id="siteName"
              name="siteName"
              type="text"
              required
              defaultValue={general.siteName}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
            />
          </div>

          <div>
            <label htmlFor="whatsappNumber" className="block text-xs font-semibold text-[#111827]">
              Nomor WhatsApp Admin (format 628xxx)
            </label>
            <input
              id="whatsappNumber"
              name="whatsappNumber"
              type="text"
              required
              defaultValue={general.whatsappNumber}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="tagline" className="block text-xs font-semibold text-[#111827]">
            Tagline Situs
          </label>
          <input
            id="tagline"
            name="tagline"
            type="text"
            required
            defaultValue={general.tagline}
            className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="editorialEmail" className="block text-xs font-semibold text-[#111827]">
              Email Redaksi
            </label>
            <input
              id="editorialEmail"
              name="editorialEmail"
              type="email"
              required
              defaultValue={general.editorialEmail}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
            />
          </div>

          <div>
            <label htmlFor="address" className="block text-xs font-semibold text-[#111827]">
              Alamat Sekretariat
            </label>
            <input
              id="address"
              name="address"
              type="text"
              required
              defaultValue={general.address}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
            />
          </div>

          <div>
            <label
              htmlFor="operationalHours"
              className="block text-xs font-semibold text-[#111827]"
            >
              Jam Operasional
            </label>
            <input
              id="operationalHours"
              name="operationalHours"
              type="text"
              required
              defaultValue={general.operationalHours}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="instagram" className="block text-xs font-semibold text-[#111827]">
              URL Instagram
            </label>
            <input
              id="instagram"
              name="instagram"
              type="url"
              defaultValue={general.socials.instagram ?? ''}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
            />
          </div>

          <div>
            <label htmlFor="youtube" className="block text-xs font-semibold text-[#111827]">
              URL YouTube
            </label>
            <input
              id="youtube"
              name="youtube"
              type="url"
              defaultValue={general.socials.youtube ?? ''}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
            />
          </div>

          <div>
            <label htmlFor="facebook" className="block text-xs font-semibold text-[#111827]">
              URL Facebook
            </label>
            <input
              id="facebook"
              name="facebook"
              type="url"
              defaultValue={general.socials.facebook ?? ''}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
            />
          </div>
        </div>

        <div className="max-w-xs">
          <label
            htmlFor="heroCarouselDurationSeconds"
            className="block text-xs font-semibold text-[#111827]"
          >
            Durasi Hero Carousel (Detik)
          </label>
          <input
            id="heroCarouselDurationSeconds"
            name="heroCarouselDurationSeconds"
            type="number"
            min={2}
            max={30}
            step={1}
            required
            defaultValue={general.heroCarouselDurationSeconds ?? 6}
            className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
          />
          <p className="mt-1 text-[11px] text-[#4B5563]">
            Jeda perpindahan otomatis slide headline di beranda (2–30 detik).
          </p>
        </div>
      </section>

      {/* Top Announcement Bar */}
      <section className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <h2 className="border-b border-[#E5E7EB] pb-3 font-heading text-lg font-bold text-[#111827]">
          Top Announcement Bar (Bilah Pengumuman Atas)
        </h2>

        <label className="flex items-center gap-2.5 text-sm font-medium text-[#111827]">
          <input
            type="checkbox"
            name="announcementActive"
            defaultChecked={announcement.isActive}
            className="h-4 w-4 rounded border-[#E5E7EB] text-[#14532D]"
          />
          <span>Aktifkan bilah pengumuman di bagian paling atas situs</span>
        </label>

        <div>
          <label htmlFor="announcementText" className="block text-xs font-semibold text-[#111827]">
            Teks Pengumuman
          </label>
          <input
            id="announcementText"
            name="announcementText"
            type="text"
            defaultValue={announcement.text}
            className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="announcementLinkUrl"
              className="block text-xs font-semibold text-[#111827]"
            >
              URL Tautan (misal: /katalog-kelas)
            </label>
            <input
              id="announcementLinkUrl"
              name="announcementLinkUrl"
              type="text"
              defaultValue={announcement.linkUrl ?? ''}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
            />
          </div>

          <div>
            <label
              htmlFor="announcementLinkLabel"
              className="block text-xs font-semibold text-[#111827]"
            >
              Teks Tombol Tautan
            </label>
            <input
              id="announcementLinkLabel"
              name="announcementLinkLabel"
              type="text"
              defaultValue={announcement.linkLabel ?? ''}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827]"
            />
          </div>
        </div>
      </section>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0f3f22] disabled:opacity-60"
      >
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        <span>Simpan Pengaturan Situs</span>
      </button>
    </form>
  );
}
