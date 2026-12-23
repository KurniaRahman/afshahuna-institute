import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  BATAS_UKURAN_GAMBAR_BYTE,
  BATAS_UKURAN_PDF_BYTE,
  BUCKET_STORAGE_DEFAULT,
  ekstrakPathObjekStorage,
  validasiBerkasGambar,
  validasiBerkasPdf,
  type FolderMedia,
} from './storage-config';

export type MediaFolder = FolderMedia;

export const MAX_IMAGE_SIZE_BYTES = BATAS_UKURAN_GAMBAR_BYTE;
export const MAX_PDF_SIZE_BYTES = BATAS_UKURAN_PDF_BYTE;

let cachedAdminClient: SupabaseClient | null = null;

function isLingkunganProduksi(): boolean {
  return process.env.NODE_ENV === 'production';
}

export function isSupabaseStorageConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return false;
  if (url.includes('your-project-ref') || key.includes('your-supabase-service-role-key')) {
    return false;
  }
  return true;
}

/**
 * Mengembalikan klien Supabase server-side dengan Service Role key
 * untuk operasi storage terotorisasi (unggah & hapus dari Server Actions / API Route).
 */
export function getSupabaseStorageAdmin(): SupabaseClient {
  if (cachedAdminClient) return cachedAdminClient;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey || !isSupabaseStorageConfigured()) {
    throw new Error(
      'Konfigurasi Supabase Storage belum lengkap (NEXT_PUBLIC_SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY).'
    );
  }

  cachedAdminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cachedAdminClient;
}

export function validateStorageFile(file: File, folder: MediaFolder): void {
  const pesanError =
    folder === 'pdfs' ? validasiBerkasPdf(file) : validasiBerkasGambar(file);
  if (pesanError) {
    throw new Error(pesanError);
  }
}

function buildSafeObjectPath(file: File, folder: MediaFolder, fileNamePrefix: string): string {
  const rawExt = file.name.split('.').pop()?.toLowerCase() || '';
  const safeExt = rawExt.replace(/[^a-z0-9]/g, '') || (folder === 'pdfs' ? 'pdf' : 'webp');
  const sanitizedPrefix =
    fileNamePrefix.replace(/[^a-z0-9-_]/gi, '-').replace(/-+/g, '-').toLowerCase() || 'afshahuna';
  const randomSuffix = Math.random().toString(36).slice(2, 8);
  return `${folder}/${sanitizedPrefix}-${Date.now()}-${randomSuffix}.${safeExt}`;
}

export async function uploadMediaToStorage(params: {
  file: File;
  folder: MediaFolder;
  fileNamePrefix?: string;
  bucket?: string;
}): Promise<{ path: string; publicUrl: string; provider: 'supabase' | 'local' }> {
  const {
    file,
    folder,
    fileNamePrefix = 'afshahuna',
    bucket = BUCKET_STORAGE_DEFAULT,
  } = params;
  validateStorageFile(file, folder);

  const objectPath = buildSafeObjectPath(file, folder, fileNamePrefix);
  const buffer = Buffer.from(await file.arrayBuffer());

  if (isSupabaseStorageConfigured()) {
    const client = getSupabaseStorageAdmin();
    const { error } = await client.storage.from(bucket).upload(objectPath, buffer, {
      contentType: file.type,
      upsert: false,
    });

    if (error) {
      throw new Error(`Gagal mengunggah file ke Supabase Storage: ${error.message}`);
    }

    const { data } = client.storage.from(bucket).getPublicUrl(objectPath);
    return {
      path: objectPath,
      publicUrl: data.publicUrl,
      provider: 'supabase',
    };
  }

  if (isLingkunganProduksi()) {
    throw new Error(
      'Supabase Storage belum terkonfigurasi di produksi. Fallback public/uploads dinonaktifkan.'
    );
  }

  // Fallback lokal khusus pengembangan ketika kredensial Supabase Storage belum diatur
  const uploadsRoot = path.join(process.cwd(), 'public', 'uploads');
  const targetFilePath = path.join(uploadsRoot, objectPath);
  await mkdir(path.dirname(targetFilePath), { recursive: true });
  await writeFile(targetFilePath, buffer);

  return {
    path: objectPath,
    publicUrl: `/uploads/${objectPath}`,
    provider: 'local',
  };
}

export async function deleteMediaFromStorage(
  objectPathOrUrl: string,
  bucket: string = BUCKET_STORAGE_DEFAULT
): Promise<void> {
  const normalizedPath = ekstrakPathObjekStorage(objectPathOrUrl, bucket);
  if (!normalizedPath) {
    return;
  }

  if (isSupabaseStorageConfigured()) {
    const client = getSupabaseStorageAdmin();
    const { error } = await client.storage.from(bucket).remove([normalizedPath]);
    if (error) {
      throw new Error(`Gagal menghapus file dari Supabase Storage: ${error.message}`);
    }
    return;
  }

  if (isLingkunganProduksi()) {
    throw new Error(
      'Supabase Storage belum terkonfigurasi di produksi. Fallback public/uploads dinonaktifkan.'
    );
  }

  const uploadsRoot = path.resolve(process.cwd(), 'public', 'uploads');
  const targetFilePath = path.resolve(uploadsRoot, normalizedPath);
  if (!targetFilePath.startsWith(uploadsRoot)) {
    throw new Error('Path file tidak valid.');
  }
  try {
    await unlink(targetFilePath);
  } catch {
    // Abaikan jika berkas lokal sudah tidak ada saat pembersihan
  }
}

/**
 * Menghapus beberapa objek media dari storage secara batch (untuk rollback atau pembersihan file lama).
 * Kesalahan per item dicatat tanpa menghentikan penghapusan item lainnya.
 */
export async function hapusBanyakMediaDariStorage(
  daftarPathAtauUrl: string[],
  bucket: string = BUCKET_STORAGE_DEFAULT
): Promise<void> {
  const daftarPathUnik = Array.from(
    new Set(
      daftarPathAtauUrl
        .map((item) => ekstrakPathObjekStorage(item, bucket))
        .filter((item): item is string => Boolean(item))
    )
  );

  if (daftarPathUnik.length === 0) return;

  if (isSupabaseStorageConfigured()) {
    const client = getSupabaseStorageAdmin();
    const { error } = await client.storage.from(bucket).remove(daftarPathUnik);
    if (error) {
      console.error('[storage] Gagal menghapus batch objek Supabase:', error.message);
    }
    return;
  }

  if (isLingkunganProduksi()) {
    console.error(
      '[storage] Supabase Storage belum terkonfigurasi di produksi saat pembersihan batch.'
    );
    return;
  }

  await Promise.allSettled(
    daftarPathUnik.map((itemPath) => deleteMediaFromStorage(itemPath, bucket))
  );
}
