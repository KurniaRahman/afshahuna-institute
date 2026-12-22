import { z } from 'zod';

const optionalUrlSchema = z
  .string()
  .trim()
  .optional()
  .refine(
    (val) => !val || val.startsWith('http://') || val.startsWith('https://') || val.startsWith('/'),
    'URL poster harus diawali http://, https://, atau /uploads/.'
  );

export const programInputSchema = z
  .object({
    groupType: z.enum(['katalog_kelas', 'kelas_intensif']),
    categoryId: z.string().uuid('Kategori program wajib dipilih.'),
    title: z.string().trim().min(5, 'Nama program minimal 5 karakter.').max(220),
    slug: z.string().trim().max(250).optional(),
    summary: z.string().trim().min(10, 'Ringkasan program minimal 10 karakter.').max(600),
    description: z.string().trim().min(20, 'Deskripsi program masih terlalu singkat.'),
    syllabus: z.string().trim().max(10000).optional(),
    instructorName: z.string().trim().min(2, 'Nama pengajar wajib diisi.').max(150),
    instructorTitle: z.string().trim().max(180).optional(),
    deliveryMode: z.enum(['online', 'offline', 'hybrid']),
    offlineLocation: z.string().trim().max(255).optional(),
    scheduleInfo: z.string().trim().min(3, 'Jadwal pelaksanaan wajib diisi.').max(200),
    price: z.coerce.number().int().min(0, 'Harga tidak boleh negatif.').max(100_000_000),
    discountPrice: z
      .union([
        z.literal('').transform(() => null),
        z.coerce.number().int().min(0, 'Harga diskon tidak boleh negatif.').max(100_000_000),
      ])
      .optional(),
    badgeLabel: z.string().trim().max(50).optional(),
    posterUrl: optionalUrlSchema,
    registrationStatus: z.enum(['open', 'limited', 'closed']).default('open'),
    isFeatured: z.boolean().default(false),
  })
  .superRefine((data, ctx) => {
    if (
      (data.deliveryMode === 'offline' || data.deliveryMode === 'hybrid') &&
      (!data.offlineLocation || data.offlineLocation.trim().length < 3)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['offlineLocation'],
        message: 'Lokasi pelaksanaan wajib diisi untuk program mode Offline atau Hybrid.',
      });
    }

    if (typeof data.discountPrice === 'number' && data.discountPrice >= data.price) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['discountPrice'],
        message: 'Harga diskon harus lebih rendah daripada harga normal.',
      });
    }
  });
