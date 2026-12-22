import { NextRequest, NextResponse } from 'next/server';
import { ALL_INTERNAL_ROLES } from '@/lib/auth/rbac';
import { ForbiddenError, requireRole } from '@/lib/auth/server';
import { uploadMediaToStorage, type MediaFolder } from '@/lib/supabase/storage';

const ALLOWED_FOLDERS = new Set<MediaFolder>(['covers', 'posters', 'pdfs', 'ads', 'avatars']);

export async function POST(request: NextRequest) {
  try {
    await requireRole(ALL_INTERNAL_ROLES);
  } catch (err) {
    const message = err instanceof ForbiddenError ? err.message : 'Tidak terautentikasi.';
    return NextResponse.json({ error: message }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const folderRaw = String(formData.get('folder') || 'covers') as MediaFolder;
    const prefix = String(formData.get('prefix') || 'afshahuna');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Berkas unggahan wajib disertakan.' }, { status: 400 });
    }

    if (!ALLOWED_FOLDERS.has(folderRaw)) {
      return NextResponse.json({ error: 'Folder tujuan unggahan tidak valid.' }, { status: 400 });
    }

    const uploaded = await uploadMediaToStorage({
      file,
      folder: folderRaw,
      fileNamePrefix: prefix,
    });

    return NextResponse.json(uploaded, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal mengunggah berkas.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
