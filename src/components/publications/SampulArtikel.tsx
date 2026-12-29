'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

interface SampulArtikelProps {
  src?: string | null;
  alt: string;
  sizes?: string;
  prioritas?: boolean;
}

function ambilGambarSampul(src?: string | null): string | null {
  const url = src?.trim();
  return url ? url : null;
}

export function SampulArtikel({
  src,
  alt,
  sizes = '(max-width: 768px) 100vw, 33vw',
  prioritas = false,
}: SampulArtikelProps) {
  const urlSampul = ambilGambarSampul(src);
  const [gagalMuat, setGagalMuat] = useState(false);

  useEffect(() => {
    setGagalMuat(false);
  }, [urlSampul]);

  const adaSampul = Boolean(urlSampul && !gagalMuat);
  const tampilFallback = !adaSampul;

  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-t-xl bg-[#F4F7F5]">
      {adaSampul && urlSampul ? (
        <Image
          src={urlSampul}
          alt={alt}
          fill
          sizes={sizes}
          priority={prioritas}
          onError={() => setGagalMuat(true)}
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
        />
      ) : (
        tampilFallback && (
          <div className="flex h-full w-full items-center justify-center border-b border-[#14532D]/10 bg-gradient-to-br from-[#14532D]/5 via-[#F4F7F5] to-[#14532D]/5 p-6">
            <Image
              src="/logo_tulisan_navbar.png"
              alt="Afshahuna Institute"
              width={180}
              height={54}
              className="h-10 w-auto object-contain opacity-80 transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
            />
          </div>
        )
      )}
    </div>
  );
}
