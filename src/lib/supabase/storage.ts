import { createClient, SupabaseClient } from '@supabase/supabase-js';

export type MediaFolder = 'covers' | 'posters' | 'pdfs' | 'ads' | 'avatars';

const DEFAULT_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || 'afsahuna-media';

const IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const PDF_MIME_TYPES = new Set(['application/pdf']);

const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_PDF_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

let cachedAdminClient: SupabaseClient | null = null;

/**
 * Returns a server-side Supabase client configured with the Service Role key
 * for privileged storage operations (uploads & deletions from Server Actions).
 */
export function getSupabaseStorageAdmin(): SupabaseClient {
  if (cachedAdminClient) return cachedAdminClient;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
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

export async function uploadMediaToStorage(params: {
  file: File;
  folder: MediaFolder;
  fileNamePrefix?: string;
  bucket?: string;
}): Promise<{ path: string; publicUrl: string }> {
  const { file, folder, fileNamePrefix = 'afsahuna', bucket = DEFAULT_BUCKET } = params;
  validateStorageFile(file, folder);

  const client = getSupabaseStorageAdmin();
  const ext = file.name.split('.').pop()?.toLowerCase() || (folder === 'pdfs' ? 'pdf' : 'webp');
  const sanitizedPrefix = fileNamePrefix.replace(/[^a-z0-9-_]/gi, '-').toLowerCase();
  const objectPath = `${folder}/${sanitizedPrefix}-${Date.now()}.${ext}`;

  const arrayBuffer = await file.arrayBuffer();
  const { error } = await client.storage.from(bucket).upload(objectPath, arrayBuffer, {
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
  };
}

export async function deleteMediaFromStorage(
  objectPath: string,
  bucket: string = DEFAULT_BUCKET
): Promise<void> {
  const client = getSupabaseStorageAdmin();
  const { error } = await client.storage.from(bucket).remove([objectPath]);
  if (error) {
    throw new Error(`Gagal menghapus file dari Supabase Storage: ${error.message}`);
  }
}
