'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { z } from 'zod';
import { db } from '@/db';
import { siteSettings } from '@/db/schema';
import { ADMIN_ONLY_ROLES } from '@/lib/auth/rbac';
import { ForbiddenError, requireRole } from '@/lib/auth/server';

export interface SettingsActionState {
  success?: boolean;
  error?: string;
  message?: string;
}

const optionalUrl = z
  .string()
  .trim()
  .optional()
  .refine(
    (v) => !v || v.startsWith('http://') || v.startsWith('https://') || v.startsWith('/'),
    'URL harus diawali http://, https://, atau /.'
  );

const staticPagesSchema = z.object({
  aboutTitle: z.string().trim().min(3, 'Judul halaman Tentang wajib diisi.').max(160),
  aboutDescription: z.string().trim().min(10, 'Profil lembaga minimal 10 karakter.').max(5000),
  aboutVision: z.string().trim().min(10, 'Visi lembaga minimal 10 karakter.').max(1500),
  aboutMissionsRaw: z.string().trim().min(5, 'Misi lembaga wajib diisi.'),
  teamMembersRaw: z.string().trim().min(3, 'Daftar tim keilmuan wajib diisi.'),
  contactTitle: z.string().trim().min(3, 'Judul halaman Kontak wajib diisi.').max(160),
  contactDescription: z.string().trim().min(10, 'Deskripsi kontak minimal 10 karakter.').max(2000),
  helpTitle: z.string().trim().min(3, 'Judul halaman Bantuan wajib diisi.').max(160),
  submissionEmail: z.string().trim().email('Email redaksi Kirim Tulisan tidak valid.'),
  submissionGuidelinesRaw: z.string().trim().min(5, 'Ketentuan Kirim Tulisan wajib diisi.'),
  faqsJson: z.string().min(2),
});

const globalSettingsSchema = z.object({
  siteName: z.string().trim().min(2, 'Nama situs wajib diisi.').max(120),
  tagline: z.string().trim().min(5, 'Tagline situs wajib diisi.').max(300),
  whatsappNumber: z
    .string()
    .trim()
    .min(8, 'Nomor WhatsApp admin minimal 8 digit.')
    .max(30)
    .regex(/^[+0-9\s-]+$/, 'Nomor WhatsApp tidak valid.'),
  editorialEmail: z.string().trim().email('Format email redaksi tidak valid.'),
  address: z.string().trim().min(4, 'Alamat sekretariat wajib diisi.').max(300),
  operationalHours: z.string().trim().min(4, 'Jam operasional wajib diisi.').max(150),
  heroCarouselDurationSeconds: z.coerce
    .number()
    .int()
    .min(2, 'Durasi carousel minimal 2 detik.')
    .max(30, 'Durasi carousel maksimal 30 detik.')
    .default(6),
  instagram: optionalUrl,
  youtube: optionalUrl,
  facebook: optionalUrl,
  announcementActive: z.boolean(),
  announcementText: z.string().trim().max(300).optional(),
  announcementLinkUrl: optionalUrl,
  announcementLinkLabel: z.string().trim().max(60).optional(),
});

function revalidateAllSettingsPaths() {
  revalidateTag('settings');
  revalidateTag('homepage');
  revalidatePath('/');
  revalidatePath('/tentang');
  revalidatePath('/kontak');
  revalidatePath('/bantuan');
  revalidatePath('/proofreading');
  revalidatePath('/admin/halaman-statis');
  revalidatePath('/admin/pengaturan');
}

export async function saveStaticPagesAction(
  _prevState: SettingsActionState,
  formData: FormData
): Promise<SettingsActionState> {
  try {
    await requireRole(ADMIN_ONLY_ROLES);
  } catch (err) {
    return { error: err instanceof ForbiddenError ? err.message : 'Akses ditolak.' };
  }

  if (!db) {
    return { error: 'Database belum terhubung.' };
  }

  const parsed = staticPagesSchema.safeParse({
    aboutTitle: formData.get('aboutTitle'),
    aboutDescription: formData.get('aboutDescription'),
    aboutVision: formData.get('aboutVision'),
    aboutMissionsRaw: formData.get('aboutMissionsRaw'),
    teamMembersRaw: formData.get('teamMembersRaw'),
    contactTitle: formData.get('contactTitle'),
    contactDescription: formData.get('contactDescription'),
    helpTitle: formData.get('helpTitle'),
    submissionEmail: formData.get('submissionEmail'),
    submissionGuidelinesRaw: formData.get('submissionGuidelinesRaw'),
    faqsJson: formData.get('faqsJson'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Data halaman statis tidak valid.' };
  }

  const d = parsed.data;
  const missions = d.aboutMissionsRaw
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  const teamMembers = d.teamMembersRaw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [name, ...rest] = line.split('|');
      return {
        name: (name || '').trim(),
        role: rest.join('|').trim() || 'Tim Keilmuan',
      };
    })
    .filter((m) => m.name.length > 0);

  const submissionGuidelines = d.submissionGuidelinesRaw
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  let faqs: Array<{ question: string; answer: string }> = [];
  try {
    const rawFaqs = JSON.parse(d.faqsJson);
    if (Array.isArray(rawFaqs)) {
      faqs = rawFaqs
        .map((f) => ({
          question: String(f?.question || '').trim(),
          answer: String(f?.answer || '').trim(),
        }))
        .filter((f) => f.question.length > 0 && f.answer.length > 0);
    }
  } catch {
    return { error: 'Format daftar FAQ tidak valid.' };
  }

  if (missions.length === 0 || teamMembers.length === 0 || submissionGuidelines.length === 0) {
    return { error: 'Misi, Tim Keilmuan, dan Ketentuan Kirim Tulisan minimal berisi 1 baris.' };
  }

  const now = new Date();
  try {
    const entries = [
      {
        key: 'about_page',
        value: {
          title: d.aboutTitle,
          description: d.aboutDescription,
          vision: d.aboutVision,
          missions,
          teamMembers,
        },
      },
      {
        key: 'contact_page',
        value: {
          title: d.contactTitle,
          description: d.contactDescription,
        },
      },
      {
        key: 'help_page',
        value: {
          title: d.helpTitle,
          submissionEmail: d.submissionEmail,
          submissionGuidelines,
          faqs,
        },
      },
    ];

    for (const entry of entries) {
      await db
        .insert(siteSettings)
        .values({ key: entry.key, value: entry.value, updatedAt: now })
        .onConflictDoUpdate({
          target: siteSettings.key,
          set: { value: entry.value, updatedAt: now },
        });
    }

    revalidateAllSettingsPaths();
    return { success: true, message: 'Konten halaman Tentang, Kontak & Bantuan berhasil diperbarui.' };
  } catch {
    return { error: 'Gagal menyimpan konten halaman statis.' };
  }
}

export async function saveGlobalSettingsAction(
  _prevState: SettingsActionState,
  formData: FormData
): Promise<SettingsActionState> {
  try {
    await requireRole(ADMIN_ONLY_ROLES);
  } catch (err) {
    return { error: err instanceof ForbiddenError ? err.message : 'Akses ditolak.' };
  }

  if (!db) {
    return { error: 'Database belum terhubung.' };
  }

  const parsed = globalSettingsSchema.safeParse({
    siteName: formData.get('siteName'),
    tagline: formData.get('tagline'),
    whatsappNumber: formData.get('whatsappNumber'),
    editorialEmail: formData.get('editorialEmail'),
    address: formData.get('address'),
    operationalHours: formData.get('operationalHours'),
    heroCarouselDurationSeconds: formData.get('heroCarouselDurationSeconds') ?? 6,
    instagram: String(formData.get('instagram') || ''),
    youtube: String(formData.get('youtube') || ''),
    facebook: String(formData.get('facebook') || ''),
    announcementActive:
      formData.get('announcementActive') === 'on' ||
      formData.get('announcementActive') === 'true',
    announcementText: String(formData.get('announcementText') || ''),
    announcementLinkUrl: String(formData.get('announcementLinkUrl') || ''),
    announcementLinkLabel: String(formData.get('announcementLinkLabel') || ''),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Pengaturan situs tidak valid.' };
  }

  const d = parsed.data;
  const now = new Date();

  try {
    const generalValue = {
      siteName: d.siteName,
      tagline: d.tagline,
      whatsappNumber: d.whatsappNumber.replace(/\D/g, ''),
      editorialEmail: d.editorialEmail,
      address: d.address,
      operationalHours: d.operationalHours,
      heroCarouselDurationSeconds: d.heroCarouselDurationSeconds,
      socials: {
        instagram: d.instagram || '',
        youtube: d.youtube || '',
        facebook: d.facebook || '',
      },
    };

    const announcementValue = {
      isActive: d.announcementActive,
      text: d.announcementText || '',
      linkUrl: d.announcementLinkUrl || '',
      linkLabel: d.announcementLinkLabel || 'Selengkapnya',
    };

    await db
      .insert(siteSettings)
      .values({ key: 'general', value: generalValue, updatedAt: now })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: { value: generalValue, updatedAt: now },
      });

    await db
      .insert(siteSettings)
      .values({ key: 'announcement_bar', value: announcementValue, updatedAt: now })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: { value: announcementValue, updatedAt: now },
      });

    revalidateAllSettingsPaths();
    return { success: true, message: 'Pengaturan global situs & Announcement Bar berhasil disimpan.' };
  } catch {
    return { error: 'Gagal menyimpan pengaturan global situs.' };
  }
}
