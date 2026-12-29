import { z } from 'zod';

export type AdPlacement = 'home_middle' | 'article_sidebar' | 'article_bottom';

export interface AdminAdSlotItem {
  id: string;
  title: string;
  placement: AdPlacement;
  imageDesktopUrl: string;
  imageMobileUrl: string | null;
  targetUrl: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt: string;
}

export const AD_PLACEMENT_LABELS: Record<AdPlacement, string> = {
  home_middle: 'Beranda Tengah (home_middle)',
  article_sidebar: 'Sidebar Beranda & Artikel (article_sidebar)',
  article_bottom: 'Bawah Artikel/Esai (article_bottom)',
};

export function getAdScheduleStatus(
  slot: Pick<AdminAdSlotItem, 'isActive' | 'startDate' | 'endDate'>,
  now: Date = new Date()
): 'tayang' | 'terjadwal' | 'kedaluwarsa' | 'nonaktif' {
  if (!slot.isActive) return 'nonaktif';
  const start = new Date(slot.startDate);
  const end = new Date(slot.endDate);
  if (now < start) return 'terjadwal';
  if (now > end) return 'kedaluwarsa';
  return 'tayang';
}

const urlOrPathSchema = z
  .string()
  .trim()
  .min(1, 'URL wajib diisi.')
  .refine(
    (v) => v.startsWith('http://') || v.startsWith('https://') || v.startsWith('/'),
    'URL harus diawali http://, https://, atau /.'
  );

const optionalUrlOrPathSchema = z
  .string()
  .trim()
  .optional()
  .refine(
    (v) => !v || v.startsWith('http://') || v.startsWith('https://') || v.startsWith('/'),
    'URL gambar mobile tidak valid.'
  );

export const adSlotInputSchema = z
  .object({
    title: z.string().trim().min(3, 'Judul banner minimal 3 karakter.').max(150),
    placement: z.enum(['home_middle', 'article_sidebar', 'article_bottom']),
    imageDesktopUrl: urlOrPathSchema,
    imageMobileUrl: optionalUrlOrPathSchema,
    targetUrl: urlOrPathSchema,
    startDate: z.string().min(1, 'Tanggal mulai tayang wajib diisi.'),
    endDate: z.string().min(1, 'Tanggal berakhir tayang wajib diisi.'),
    isActive: z.boolean().default(true),
  })
  .superRefine((data, ctx) => {
    const start = new Date(data.startDate);
    const end = new Date(data.endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['startDate'],
        message: 'Format tanggal tayang tidak valid.',
      });
      return;
    }
    if (end < start) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endDate'],
        message: 'Tanggal selesai tayang harus sama dengan atau setelah tanggal mulai.',
      });
    }
  });
