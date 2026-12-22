'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/db';
import { inquiries, programs } from '@/db/schema';
import { ALL_INTERNAL_ROLES } from '@/lib/auth/rbac';
import { ForbiddenError, requireRole } from '@/lib/auth/server';
import type { InquiryStatus } from '@/lib/data/inquiries';
import { getSiteSettings } from '@/lib/data/site';
import { buildWhatsAppUrl } from '@/lib/navigation';

export interface InquirySubmitState {
  success?: boolean;
  error?: string;
  whatsappUrl?: string;
  inquiryId?: string;
}

const baseInquirySchema = z.object({
  fullName: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter.').max(150),
  whatsappNumber: z
    .string()
    .trim()
    .min(8, 'Nomor WhatsApp minimal 8 digit.')
    .max(30)
    .regex(/^[+0-9\s-]+$/, 'Nomor WhatsApp hanya boleh berisi angka, spasi, +, atau -.'),
  email: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || z.string().email().safeParse(v).success, 'Format email tidak valid.'),
  notes: z.string().trim().max(2000).optional(),
});

const programInquirySchema = baseInquirySchema.extend({
  programId: z.string().uuid('Program tidak valid.'),
  selectedMode: z.enum(['online', 'offline']).optional(),
});

const proofreadingInquirySchema = baseInquirySchema.extend({
  documentType: z.string().trim().min(2, 'Jenis dokumen wajib dipilih.').max(100),
  estimatedVolume: z.string().trim().min(1, 'Estimasi halaman/kata wajib diisi.').max(80),
});

export async function submitProgramInquiryAction(
  _prevState: InquirySubmitState,
  formData: FormData
): Promise<InquirySubmitState> {
  if (!db) {
    return { error: 'Sistem database belum terhubung.' };
  }

  const parsed = programInquirySchema.safeParse({
    programId: formData.get('programId'),
    fullName: formData.get('fullName'),
    whatsappNumber: formData.get('whatsappNumber'),
    email: String(formData.get('email') || '') || undefined,
    selectedMode: String(formData.get('selectedMode') || '') || undefined,
    notes: String(formData.get('notes') || '') || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Data pendaftaran tidak valid.' };
  }

  const data = parsed.data;

  try {
    const [program] = await db
      .select({
        id: programs.id,
        title: programs.title,
        deliveryMode: programs.deliveryMode,
        offlineLocation: programs.offlineLocation,
        registrationStatus: programs.registrationStatus,
      })
      .from(programs)
      .where(eq(programs.id, data.programId))
      .limit(1);

    if (!program) {
      return { error: 'Program kelas tidak ditemukan.' };
    }

    if (program.registrationStatus === 'closed') {
      return { error: 'Mohon maaf, pendaftaran untuk program ini sudah ditutup.' };
    }

    const modeToSave =
      program.deliveryMode === 'hybrid'
        ? data.selectedMode || 'online'
        : program.deliveryMode;

    const [inserted] = await db
      .insert(inquiries)
      .values({
        inquiryType: 'program',
        programId: program.id,
        fullName: data.fullName,
        whatsappNumber: data.whatsappNumber,
        email: data.email || null,
        selectedMode: modeToSave,
        notes: data.notes || null,
        status: 'baru',
      })
      .returning({ id: inquiries.id });

    const { general } = await getSiteSettings();
    const waMessage = [
      'Assalamualaikum Admin Afshahuna Institute,',
      'Saya ingin mendaftar / berkonsultasi program kelas berikut:',
      `• Program: ${program.title}`,
      `• Metode Pilihan: ${modeToSave.toUpperCase()}${
        modeToSave === 'offline' && program.offlineLocation
          ? ` (${program.offlineLocation})`
          : ''
      }`,
      `• Nama: ${data.fullName}`,
      `• WhatsApp: ${data.whatsappNumber}`,
      data.email ? `• Email: ${data.email}` : null,
      data.notes ? `• Catatan: ${data.notes}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    revalidatePath('/admin');
    revalidatePath('/admin/pendaftar');

    return {
      success: true,
      inquiryId: inserted.id,
      whatsappUrl: buildWhatsAppUrl(general.whatsappNumber, waMessage),
    };
  } catch {
    return { error: 'Gagal menyimpan pendaftaran. Silakan coba kembali.' };
  }
}

export async function submitProofreadingInquiryAction(
  _prevState: InquirySubmitState,
  formData: FormData
): Promise<InquirySubmitState> {
  if (!db) {
    return { error: 'Sistem database belum terhubung.' };
  }

  const parsed = proofreadingInquirySchema.safeParse({
    fullName: formData.get('fullName'),
    whatsappNumber: formData.get('whatsappNumber'),
    email: String(formData.get('email') || '') || undefined,
    documentType: formData.get('documentType'),
    estimatedVolume: formData.get('estimatedVolume'),
    notes: String(formData.get('notes') || '') || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Data pengajuan proofreading tidak valid.' };
  }

  const data = parsed.data;

  try {
    const [inserted] = await db
      .insert(inquiries)
      .values({
        inquiryType: 'proofreading',
        programId: null,
        fullName: data.fullName,
        whatsappNumber: data.whatsappNumber,
        email: data.email || null,
        documentType: data.documentType,
        estimatedVolume: data.estimatedVolume,
        notes: data.notes || null,
        status: 'baru',
      })
      .returning({ id: inquiries.id });

    const { general } = await getSiteSettings();
    const waMessage = [
      'Assalamualaikum Admin Afshahuna Institute,',
      'Saya ingin mengajukan layanan *Proofreading & Penyuntingan Naskah*:',
      `• Nama: ${data.fullName}`,
      `• WhatsApp: ${data.whatsappNumber}`,
      data.email ? `• Email: ${data.email}` : null,
      `• Jenis Dokumen: ${data.documentType}`,
      `• Estimasi Volume: ${data.estimatedVolume}`,
      data.notes ? `• Catatan: ${data.notes}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    revalidatePath('/admin');
    revalidatePath('/admin/pendaftar');

    return {
      success: true,
      inquiryId: inserted.id,
      whatsappUrl: buildWhatsAppUrl(general.whatsappNumber, waMessage),
    };
  } catch {
    return { error: 'Gagal menyimpan pengajuan layanan. Silakan coba kembali.' };
  }
}

export async function updateInquiryStatusAction(
  inquiryId: string,
  nextStatus: InquiryStatus
): Promise<{ success?: boolean; error?: string; message?: string }> {
  try {
    await requireRole(ALL_INTERNAL_ROLES);
  } catch (err) {
    return { error: err instanceof ForbiddenError ? err.message : 'Akses ditolak.' };
  }

  if (!db) {
    return { error: 'Database belum terhubung.' };
  }

  if (!['baru', 'dihubungi', 'terkonfirmasi', 'batal'].includes(nextStatus)) {
    return { error: 'Status tindak lanjut tidak valid.' };
  }

  try {
    const [existing] = await db
      .select({ id: inquiries.id })
      .from(inquiries)
      .where(eq(inquiries.id, inquiryId))
      .limit(1);

    if (!existing) {
      return { error: 'Data pendaftar tidak ditemukan.' };
    }

    await db
      .update(inquiries)
      .set({ status: nextStatus })
      .where(eq(inquiries.id, inquiryId));

    revalidatePath('/admin');
    revalidatePath('/admin/pendaftar');
    return { success: true, message: `Status tindak lanjut diubah menjadi ${nextStatus}.` };
  } catch {
    return { error: 'Gagal memperbarui status tindak lanjut.' };
  }
}
