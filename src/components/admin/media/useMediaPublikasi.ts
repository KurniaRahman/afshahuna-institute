'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ekstrakPathObjekStorage,
  ekstrakUrlGambarDariHtml,
  validasiBerkasGambar,
  type FolderMedia,
} from '@/lib/supabase/storage-config';

export interface BerkasMediaTertunda {
  id: string;
  berkas: File;
  objectUrl: string;
  namaBerkas: string;
}

export interface HasilUnggahSaatSubmit {
  urlSampulFinal: string;
  kontenFinal: string;
  objekBaruTerunggah: string[];
  mediaDitandaiHapusFinal: string[];
}

interface UseMediaPublikasiParams {
  urlSampulAwal?: string;
  kontenHtmlAwal?: string;
}

async function unggahSatuBerkasKeApi(
  berkas: File,
  folder: FolderMedia,
  prefix: string
): Promise<{ path: string; publicUrl: string }> {
  const formData = new FormData();
  formData.append('file', berkas);
  formData.append('folder', folder);
  formData.append('prefix', prefix);

  const respons = await fetch('/api/admin/upload', {
    method: 'POST',
    body: formData,
  });

  const json = (await respons.json()) as {
    path?: string;
    publicUrl?: string;
    error?: string;
  };

  if (!respons.ok || !json.publicUrl || !json.path) {
    throw new Error(json.error || `Gagal mengunggah berkas ${berkas.name}.`);
  }

  return { path: json.path, publicUrl: json.publicUrl };
}

async function rollbackUnggahanKlien(daftarPath: string[]): Promise<void> {
  if (daftarPath.length === 0) return;
  try {
    await fetch('/api/admin/upload', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paths: daftarPath }),
    });
  } catch {
    // Abaikan error jaringan saat rollback klien
  }
}

export function useMediaPublikasi({
  urlSampulAwal = '',
  kontenHtmlAwal = '',
}: UseMediaPublikasiParams) {
  const daftarFotoAwal = ekstrakUrlGambarDariHtml(kontenHtmlAwal);

  // State terpisah: pending, existing, markedForDeletion
  const [sampulTertunda, setSampulTertunda] = useState<BerkasMediaTertunda | null>(null);
  const [urlSampulTersimpan, setUrlSampulTersimpan] = useState<string>(urlSampulAwal);

  const [daftarFotoNaskahTertunda, setDaftarFotoNaskahTertunda] = useState<
    BerkasMediaTertunda[]
  >([]);
  const [daftarFotoNaskahTersimpan, setDaftarFotoNaskahTersimpan] =
    useState<string[]>(daftarFotoAwal);

  const [daftarDitandaiHapus, setDaftarDitandaiHapus] = useState<string[]>([]);

  // Ref untuk melacak seluruh object URL aktif agar pasti dicabut saat reset / unmount
  const objectUrlAktifRef = useRef<Set<string>>(new Set());

  const cabutObjectUrl = useCallback((objectUrl: string) => {
    if (!objectUrl) return;
    if (objectUrlAktifRef.current.has(objectUrl)) {
      URL.revokeObjectURL(objectUrl);
      objectUrlAktifRef.current.delete(objectUrl);
    } else if (objectUrl.startsWith('blob:')) {
      URL.revokeObjectURL(objectUrl);
    }
  }, []);

  const bersihkanSemuaObjectUrl = useCallback(() => {
    objectUrlAktifRef.current.forEach((url) => {
      URL.revokeObjectURL(url);
    });
    objectUrlAktifRef.current.clear();
  }, []);

  useEffect(() => {
    return () => {
      bersihkanSemuaObjectUrl();
    };
  }, [bersihkanSemuaObjectUrl]);

  const tandaiUntukDihapus = useCallback((urlAtauPath: string) => {
    if (!urlAtauPath || !ekstrakPathObjekStorage(urlAtauPath)) return;
    setDaftarDitandaiHapus((prev) =>
      prev.includes(urlAtauPath) ? prev : [...prev, urlAtauPath]
    );
  }, []);

  const pilihBerkasSampul = useCallback(
    (berkas: File): { berhasil: boolean; pesanError?: string } => {
      const pesanError = validasiBerkasGambar(berkas);
      if (pesanError) {
        return { berhasil: false, pesanError };
      }

      if (sampulTertunda) {
        cabutObjectUrl(sampulTertunda.objectUrl);
      }

      if (urlSampulTersimpan && ekstrakPathObjekStorage(urlSampulTersimpan)) {
        tandaiUntukDihapus(urlSampulTersimpan);
        setUrlSampulTersimpan('');
      }

      const objectUrl = URL.createObjectURL(berkas);
      objectUrlAktifRef.current.add(objectUrl);

      setSampulTertunda({
        id: `sampul-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        berkas,
        objectUrl,
        namaBerkas: berkas.name,
      });

      return { berhasil: true };
    },
    [cabutObjectUrl, sampulTertunda, tandaiUntukDihapus, urlSampulTersimpan]
  );

  const ubahUrlSampulManual = useCallback(
    (urlBaru: string) => {
      if (sampulTertunda) {
        cabutObjectUrl(sampulTertunda.objectUrl);
        setSampulTertunda(null);
      }
      setUrlSampulTersimpan(urlBaru);
    },
    [cabutObjectUrl, sampulTertunda]
  );

  const hapusSampul = useCallback(() => {
    if (sampulTertunda) {
      cabutObjectUrl(sampulTertunda.objectUrl);
      setSampulTertunda(null);
      return;
    }

    if (urlSampulTersimpan) {
      tandaiUntukDihapus(urlSampulTersimpan);
      setUrlSampulTersimpan('');
    }
  }, [cabutObjectUrl, sampulTertunda, tandaiUntukDihapus, urlSampulTersimpan]);

  const tambahFotoNaskahTertunda = useCallback(
    (berkas: File): { objectUrl?: string; pesanError?: string } => {
      const pesanError = validasiBerkasGambar(berkas);
      if (pesanError) {
        return { pesanError };
      }

      const objectUrl = URL.createObjectURL(berkas);
      objectUrlAktifRef.current.add(objectUrl);

      setDaftarFotoNaskahTertunda((prev) => [
        ...prev,
        {
          id: `naskah-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          berkas,
          objectUrl,
          namaBerkas: berkas.name,
        },
      ]);

      return { objectUrl };
    },
    []
  );

  const hapusFotoNaskah = useCallback(
    (src: string) => {
      const cocokTertunda = daftarFotoNaskahTertunda.find((item) => item.objectUrl === src);
      if (cocokTertunda) {
        cabutObjectUrl(cocokTertunda.objectUrl);
        setDaftarFotoNaskahTertunda((prev) =>
          prev.filter((item) => item.objectUrl !== src)
        );
        return;
      }

      if (ekstrakPathObjekStorage(src)) {
        tandaiUntukDihapus(src);
      }
    },
    [cabutObjectUrl, daftarFotoNaskahTertunda, tandaiUntukDihapus]
  );

  const unggahSemuaMediaSaatSubmit = useCallback(
    async (kontenHtmlSaatIni: string): Promise<HasilUnggahSaatSubmit> => {
      const objekBaruTerunggah: string[] = [];
      let urlSampulFinal = urlSampulTersimpan.trim();
      let kontenFinal = kontenHtmlSaatIni;

      try {
        // 1. Unggah sampul tertunda jika ada
        if (sampulTertunda) {
          const hasilSampul = await unggahSatuBerkasKeApi(
            sampulTertunda.berkas,
            'covers',
            'sampul'
          );
          objekBaruTerunggah.push(hasilSampul.path);
          urlSampulFinal = hasilSampul.publicUrl;
        }

        // 2. Unggah foto naskah tertunda yang masih ada di dalam HTML editor
        const fotoTertundaAktif = daftarFotoNaskahTertunda.filter((item) =>
          kontenFinal.includes(item.objectUrl)
        );

        for (const item of fotoTertundaAktif) {
          const hasilFoto = await unggahSatuBerkasKeApi(item.berkas, 'covers', 'naskah');
          objekBaruTerunggah.push(hasilFoto.path);
          kontenFinal = kontenFinal.split(item.objectUrl).join(hasilFoto.publicUrl);
        }

        // 3. Kumpulkan seluruh file lama yang ditandai hapus (mode edit)
        const himpunanHapus = new Set<string>(daftarDitandaiHapus);

        if (
          urlSampulAwal &&
          ekstrakPathObjekStorage(urlSampulAwal) &&
          urlSampulFinal !== urlSampulAwal
        ) {
          himpunanHapus.add(urlSampulAwal);
        }

        for (const urlLama of daftarFotoNaskahTersimpan) {
          if (ekstrakPathObjekStorage(urlLama) && !kontenFinal.includes(urlLama)) {
            himpunanHapus.add(urlLama);
          }
        }

        return {
          urlSampulFinal,
          kontenFinal,
          objekBaruTerunggah,
          mediaDitandaiHapusFinal: Array.from(himpunanHapus),
        };
      } catch (err) {
        await rollbackUnggahanKlien(objekBaruTerunggah);
        throw err;
      }
    },
    [
      daftarDitandaiHapus,
      daftarFotoNaskahTersimpan,
      daftarFotoNaskahTertunda,
      sampulTertunda,
      urlSampulAwal,
      urlSampulTersimpan,
    ]
  );

  const resetSemuaMedia = useCallback(() => {
    bersihkanSemuaObjectUrl();
    setSampulTertunda(null);
    setDaftarFotoNaskahTertunda([]);
    setUrlSampulTersimpan(urlSampulAwal);
    setDaftarFotoNaskahTersimpan(ekstrakUrlGambarDariHtml(kontenHtmlAwal));
    setDaftarDitandaiHapus([]);
  }, [bersihkanSemuaObjectUrl, kontenHtmlAwal, urlSampulAwal]);

  return {
    sampulTertunda,
    urlSampulTersimpan,
    urlPratinjauSampul: sampulTertunda?.objectUrl || urlSampulTersimpan,
    daftarFotoNaskahTertunda,
    daftarFotoNaskahTersimpan,
    daftarDitandaiHapus,
    pilihBerkasSampul,
    ubahUrlSampulManual,
    hapusSampul,
    tambahFotoNaskahTertunda,
    hapusFotoNaskah,
    unggahSemuaMediaSaatSubmit,
    resetSemuaMedia,
  };
}
