import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

export type MediaFolder = 'covers' | 'posters' | 'pdfs' | 'ads' | 'avatars';

const DEFAULT_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || 'afshahuna-media';

const IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const PDF_MIME_TYPES = new Set(['application/pdf']);

export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_PDF_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

let cachedAdminClient: SupabaseClient | null = null;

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
 * Returns a server-side Supabase client configured with the Service Role key
 * for privileged storage operations (uploads & deletions from Server Actions).
 */
export function getSupabaseStorageAdmin(): SupabaseClient {
  if (cachedAdminClient) return cachedAdminClient;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey || !isSupabaseStorageConfigured()) {
    throw new Error(
      'Missing Supabase Storage configuration (NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY).'
    );
  }

  cachedAdminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cachedAdminClient;
}

export function validateStorageFile(file: File, folder: MediaFolder): void {
  const isPdf = folder === 'pdfs';
  const allowedMimes = isPdf ? PDF_MIME_TYPES : IMAGE_MIME_TYPES;
  const maxBytes = isPdf ? MAX_PDF_SIZE_BYTES : MAX_IMAGE_SIZE_BYTES;

  if (!allowedMimes.has(file.type)) {
    throw new Error(
      isPdf
        ? 'Format dokumen kajian harus berupa file PDF (.pdf).'
        : 'Format gambar harus berupa JPG, PNG, atau WebP.'
    );
  }

  if (file.size > maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    throw new Error(`Ukuran file melebihi batas maksimum ${maxMb} MB.`);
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
  const { file, folder, fileNamePrefix = 'afshahuna', bucket = DEFAULT_BUCKET } = params;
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

  // Local fallback for development when Supabase Storage credentials are not yet configured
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
  objectPath: string,
  bucket: string = DEFAULT_BUCKET
): Promise<void> {
  if (isSupabaseStorageConfigured()) {
    const client = getSupabaseStorageAdmin();
    const { error } = await client.storage.from(bucket).remove([objectPath]);
    if (error) {
      throw new Error(`Gagal menghapus file dari Supabase Storage: ${error.message}`);
    }
    return;
  }

  const sanitizedPath = objectPath.replace(/^\/+uploads\/+/, '');
  const uploadsRoot = path.resolve(process.cwd(), 'public', 'uploads');
  const targetFilePath = path.resolve(uploadsRoot, sanitizedPath);
  if (!targetFilePath.startsWith(uploadsRoot)) {
    throw new Error('Path file tidak valid.');
  }
  try {
    await unlink(targetFilePath);
  } catch {
    // Ignore missing local file during cleanup
  }
}
