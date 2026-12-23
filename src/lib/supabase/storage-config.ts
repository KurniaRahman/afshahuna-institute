export type FolderMedia = 'covers' | 'posters' | 'pdfs' | 'ads' | 'avatars';

export const BUCKET_STORAGE_DEFAULT =
  process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET ||
  process.env.SUPABASE_STORAGE_BUCKET ||
  'afshahuna-media';

export const BATAS_UKURAN_GAMBAR_MB = 2;
export const BATAS_UKURAN_GAMBAR_BYTE = BATAS_UKURAN_GAMBAR_MB * 1024 * 1024; // 2 MB

export const BATAS_UKURAN_PDF_MB = 15;
export const BATAS_UKURAN_PDF_BYTE = BATAS_UKURAN_PDF_MB * 1024 * 1024; // 15 MB

export const TIPE_MIME_GAMBAR_DIIZINKAN = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export const TIPE_MIME_PDF_DIIZINKAN = new Set(['application/pdf']);

/**
 * Memvalidasi berkas gambar (JPG, PNG, WebP) dan batas ukuran maksimal 2 MB.
 * Digunakan bersama di sisi klien maupun server agar batas ukuran selalu selaras.
 */
export function validasiBerkasGambar(berkas: File): string | null {
  if (!TIPE_MIME_GAMBAR_DIIZINKAN.has(berkas.type)) {
    return 'Format gambar harus berupa JPG, PNG, atau WebP.';
  }
  if (berkas.size > BATAS_UKURAN_GAMBAR_BYTE) {
    return `Ukuran gambar melebihi batas maksimum ${BATAS_UKURAN_GAMBAR_MB} MB.`;
  }
  return null;
}

/**
 * Memvalidasi berkas PDF dan batas ukuran maksimal 15 MB.
 */
export function validasiBerkasPdf(berkas: File): string | null {
  if (!TIPE_MIME_PDF_DIIZINKAN.has(berkas.type)) {
    return 'Format dokumen kajian harus berupa file PDF (.pdf).';
  }
  if (berkas.size > BATAS_UKURAN_PDF_BYTE) {
    return `Ukuran PDF melebihi batas maksimum ${BATAS_UKURAN_PDF_MB} MB.`;
  }
  return null;
}

/**
 * Mengekstrak path objek di dalam bucket Supabase Storage dari URL publik atau path relatif.
 * Mengembalikan null jika URL berasal dari domain eksternal atau blob lokal.
 */
export function ekstrakPathObjekStorage(
  urlAtauPath: string,
  bucket: string = BUCKET_STORAGE_DEFAULT
): string | null {
  const nilai = urlAtauPath.trim();
  if (!nilai || nilai.startsWith('blob:') || nilai.startsWith('data:')) {
    return null;
  }

  // Path relatif lokal (mode dev)
  if (nilai.startsWith('/uploads/')) {
    return nilai.replace(/^\/+uploads\/+/, '');
  }

  // Sudah berupa path objek bucket (misal: "covers/sampul-123.webp")
  if (!nilai.startsWith('http://') && !nilai.startsWith('https://') && !nilai.startsWith('/')) {
    return nilai;
  }

  try {
    const parsedUrl = new URL(nilai);
    const penandaPublik = `/storage/v1/object/public/${bucket}/`;
    const idx = parsedUrl.pathname.indexOf(penandaPublik);
    if (idx !== -1) {
      return decodeURIComponent(parsedUrl.pathname.slice(idx + penandaPublik.length));
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Mengekstrak seluruh nilai atribut src pada tag <img> dari string HTML.
 */
export function ekstrakUrlGambarDariHtml(html: string): string[] {
  if (!html) return [];
  const hasil: string[] = [];
  const regexImg = /<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = regexImg.exec(html)) !== null) {
    if (match[1]) {
      hasil.push(match[1]);
    }
  }
  return Array.from(new Set(hasil));
}
