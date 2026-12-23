'use client';

import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react';
import { X } from 'lucide-react';

interface BlokFotoNaskahProps extends NodeViewProps {
  onHapusFoto: (src: string) => void;
}

export function BlokFotoNaskah({ node, deleteNode, onHapusFoto }: BlokFotoNaskahProps) {
  const src = String(node.attrs.src || '');
  const alt = String(node.attrs.alt || 'Foto naskah');
  const adalahPratinjauLokal = src.startsWith('blob:');

  const handleHapusBlok = () => {
    if (src) {
      onHapusFoto(src);
    }
    deleteNode();
  };

  return (
    <NodeViewWrapper className="my-4" data-type="blok-foto-naskah">
      <div className="group relative inline-block max-w-full overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F4F7F5]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          className="my-0! block max-h-[460px] w-auto max-w-full rounded-xl object-contain"
        />

        <button
          type="button"
          contentEditable={false}
          onClick={handleHapusBlok}
          aria-label="Hapus foto naskah"
          title="Hapus foto naskah"
          className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#111827]/80 text-white shadow-sm transition-colors hover:bg-[#DC2626]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {adalahPratinjauLokal && (
          <span
            contentEditable={false}
            className="absolute bottom-2 left-2 rounded-md bg-[#14532D]/90 px-2 py-0.5 text-[10px] font-semibold text-white"
          >
            Pratinjau lokal (diunggah saat simpan)
          </span>
        )}
      </div>
    </NodeViewWrapper>
  );
}
