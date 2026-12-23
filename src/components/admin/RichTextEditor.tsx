'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Extension } from '@tiptap/core';
import ImageExtension from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import {
  EditorContent,
  ReactNodeViewRenderer,
  useEditor,
  type NodeViewProps,
} from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Languages,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Underline as UnderlineIcon,
  Undo2,
  Unlink,
} from 'lucide-react';
import { BlokFotoNaskah } from '@/components/admin/media/BlokFotoNaskah';
import { ModalTautanEditor } from '@/components/ui/ModalTautanEditor';
import {
  BATAS_UKURAN_GAMBAR_MB,
  validasiBerkasGambar,
} from '@/lib/supabase/storage-config';

interface RichTextEditorProps {
  name: string;
  defaultValue?: string;
  onTambahFotoNaskah?: (berkas: File) => { objectUrl?: string; pesanError?: string };
  onHapusFotoNaskah?: (src: string) => void;
  resetTrigger?: number;
}

const TextDirectionExtension = Extension.create({
  name: 'textDirection',
  addGlobalAttributes() {
    return [
      {
        types: ['paragraph', 'blockquote', 'heading'],
        attributes: {
          dir: {
            default: null,
            parseHTML: (element) => element.getAttribute('dir'),
            renderHTML: (attributes) => {
              if (!attributes.dir) {
                return {};
              }
              return attributes.dir === 'rtl'
                ? { dir: 'rtl', class: 'arabic-text' }
                : { dir: attributes.dir };
            },
          },
        },
      },
    ];
  },
});

export function RichTextEditor({
  name,
  defaultValue = '',
  onTambahFotoNaskah,
  onHapusFotoNaskah,
  resetTrigger = 0,
}: RichTextEditorProps) {
  const [htmlValue, setHtmlValue] = useState(defaultValue);
  const [imageError, setImageError] = useState<string | null>(null);
  const [modalTautanTerbuka, setModalTautanTerbuka] = useState(false);
  const [urlTautanAktif, setUrlTautanAktif] = useState('');
  const [sedangEditTautan, setSedangEditTautan] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const onHapusFotoRef = useRef(onHapusFotoNaskah);

  useEffect(() => {
    onHapusFotoRef.current = onHapusFotoNaskah;
  }, [onHapusFotoNaskah]);

  const ekstensiGambarNaskah = useMemo(
    () =>
      ImageExtension.configure({
        inline: false,
        allowBase64: false,
      }).extend({
        addNodeView() {
          return ReactNodeViewRenderer((props: NodeViewProps) => (
            <BlokFotoNaskah
              {...props}
              onHapusFoto={(src) => onHapusFotoRef.current?.(src)}
            />
          ));
        },
      }),
    []
  );

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: {
          openOnClick: false,
          HTMLAttributes: {
            rel: 'noopener noreferrer',
            target: '_blank',
          },
        },
      }),
      ekstensiGambarNaskah,
      Placeholder.configure({
        placeholder:
          'Mulai menulis esai atau kajian naskah di sini... Gunakan tombol "+ Blok Arab RTL" untuk kutipan berbahasa Arab.',
      }),
      TextDirectionExtension,
    ],
    content: defaultValue || '<p></p>',
    editorProps: {
      attributes: {
        class:
          'article-prose tiptap-editor-content min-h-[380px] p-5 focus:outline-none',
      },
    },
    onUpdate: ({ editor: activeEditor }) => {
      setHtmlValue(activeEditor.getHTML());
    },
  });

  useEffect(() => {
    if (!editor || resetTrigger === 0) return;
    editor.commands.setContent(defaultValue || '<p></p>');
    setHtmlValue(defaultValue);
    setImageError(null);
  }, [defaultValue, editor, resetTrigger]);

  const handleBukaModalTautan = () => {
    if (!editor) return;
    const previousUrl = (editor.getAttributes('link').href as string | undefined) || '';
    setUrlTautanAktif(previousUrl);
    setSedangEditTautan(editor.isActive('link'));
    setModalTautanTerbuka(true);
  };

  const handleTerapkanTautan = (url: string, bukaTabBaru: boolean) => {
    if (!editor) return;
    editor
      .chain()
      .focus()
      .extendMarkRange('link')
      .setLink({
        href: url,
        target: bukaTabBaru ? '_blank' : null,
        rel: bukaTabBaru ? 'noopener noreferrer' : null,
      })
      .run();
  };

  const handleHapusTautan = () => {
    if (!editor) return;
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
  };

  const handleInsertArabicRtlBlock = () => {
    if (!editor) return;

    if (editor.isActive('blockquote')) {
      const currentDir = editor.getAttributes('blockquote').dir;
      editor
        .chain()
        .focus()
        .updateAttributes('blockquote', { dir: currentDir === 'rtl' ? null : 'rtl' })
        .run();
      return;
    }

    const { from, to } = editor.state.selection;
    const hasSelection = to > from;

    if (hasSelection) {
      editor
        .chain()
        .focus()
        .toggleBlockquote()
        .updateAttributes('blockquote', { dir: 'rtl' })
        .run();
    } else {
      editor
        .chain()
        .focus()
        .insertContent({
          type: 'blockquote',
          attrs: { dir: 'rtl' },
          content: [
            {
              type: 'paragraph',
              attrs: { dir: 'rtl' },
              content: [{ type: 'text', text: 'اَلْعِلْمُ نُورٌ — Ketik atau tempel teks Arab di sini' }],
            },
          ],
        })
        .run();
    }
  };

  const handleToggleParagraphDirection = () => {
    if (!editor) return;
    const nodeType = editor.isActive('heading')
      ? 'heading'
      : editor.isActive('blockquote')
        ? 'blockquote'
        : 'paragraph';
    const currentDir = editor.getAttributes(nodeType).dir;
    editor
      .chain()
      .focus()
      .updateAttributes(nodeType, { dir: currentDir === 'rtl' ? null : 'rtl' })
      .run();
  };

  const handlePilihFotoNaskah = (file: File | undefined) => {
    if (!file || !editor) return;
    setImageError(null);

    if (onTambahFotoNaskah) {
      const hasil = onTambahFotoNaskah(file);
      if (hasil.pesanError || !hasil.objectUrl) {
        setImageError(hasil.pesanError || 'Gagal memproses foto naskah.');
      } else {
        editor.chain().focus().setImage({ src: hasil.objectUrl, alt: file.name }).run();
      }
    } else {
      const pesanError = validasiBerkasGambar(file);
      if (pesanError) {
        setImageError(pesanError);
      }
    }

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const btnClass = (active = false) =>
    `inline-flex items-center justify-center rounded-md p-1.5 text-sm transition-colors ${
      active
        ? 'bg-[#14532D] text-white'
        : 'text-[#111827] hover:bg-white hover:text-[#14532D]'
    }`;

  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xs">
      {/* Toolbar Visual WYSIWYG */}
      <div className="flex flex-wrap items-center gap-1 border-b border-[#E5E7EB] bg-[#F4F7F5] px-3 py-2">
        <button
          type="button"
          onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
          className={btnClass(editor?.isActive('heading', { level: 2 }))}
          title="Subjudul Besar (H2)"
        >
          <Heading2 className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
          className={btnClass(editor?.isActive('heading', { level: 3 }))}
          title="Subjudul Kecil (H3)"
        >
          <Heading3 className="h-4 w-4" />
        </button>

        <span className="mx-1 h-5 w-px bg-[#E5E7EB]" aria-hidden="true" />

        <button
          type="button"
          onClick={() => editor?.chain().focus().toggleBold().run()}
          className={btnClass(editor?.isActive('bold'))}
          title="Tebal (Ctrl+B)"
        >
          <Bold className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => editor?.chain().focus().toggleItalic().run()}
          className={btnClass(editor?.isActive('italic'))}
          title="Miring (Ctrl+I)"
        >
          <Italic className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => editor?.chain().focus().toggleUnderline().run()}
          className={btnClass(editor?.isActive('underline'))}
          title="Garis Bawah (Ctrl+U)"
        >
          <UnderlineIcon className="h-4 w-4" />
        </button>

        <span className="mx-1 h-5 w-px bg-[#E5E7EB]" aria-hidden="true" />

        <button
          type="button"
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
          className={btnClass(editor?.isActive('bulletList'))}
          title="Daftar Poin"
        >
          <List className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          className={btnClass(editor?.isActive('orderedList'))}
          title="Daftar Bernomor"
        >
          <ListOrdered className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => editor?.chain().focus().toggleBlockquote().run()}
          className={btnClass(editor?.isActive('blockquote') && editor?.getAttributes('blockquote').dir !== 'rtl')}
          title="Kutipan"
        >
          <Quote className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => editor?.chain().focus().setHorizontalRule().run()}
          className={btnClass(false)}
          title="Garis Pemisah"
        >
          <Minus className="h-4 w-4" />
        </button>

        <span className="mx-1 h-5 w-px bg-[#E5E7EB]" aria-hidden="true" />

        <button
          type="button"
          onClick={handleBukaModalTautan}
          className={btnClass(editor?.isActive('link'))}
          title="Tambah / Edit Tautan"
        >
          <Link2 className="h-4 w-4" />
        </button>

        {editor?.isActive('link') && (
          <button
            type="button"
            onClick={() => editor.chain().focus().unsetLink().run()}
            className={btnClass(false)}
            title="Hapus Tautan"
          >
            <Unlink className="h-4 w-4" />
          </button>
        )}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={btnClass(false)}
          title={`Sisipkan Gambar ke Naskah (Maks. ${BATAS_UKURAN_GAMBAR_MB} MB)`}
        >
          <ImagePlus className="h-4 w-4" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => handlePilihFotoNaskah(e.target.files?.[0])}
        />

        <span className="mx-1 h-5 w-px bg-[#E5E7EB]" aria-hidden="true" />

        <button
          type="button"
          onClick={handleInsertArabicRtlBlock}
          className="inline-flex items-center gap-1 rounded-md bg-[#14532D] px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#0f3f22]"
          title="Sisipkan blok kutipan Arab kanan-ke-kiri (RTL)"
        >
          <Languages className="h-3.5 w-3.5" aria-hidden="true" />
          <span>+ Blok Arab RTL</span>
        </button>

        <button
          type="button"
          onClick={handleToggleParagraphDirection}
          className="inline-flex items-center rounded-md border border-[#E5E7EB] bg-white px-2 py-1 text-[11px] font-semibold text-[#111827] hover:bg-[#D1FAE5]"
          title="Ubah arah teks paragraf aktif antara LTR dan RTL"
        >
          RTL / LTR
        </button>

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => editor?.chain().focus().undo().run()}
            disabled={!editor?.can().undo()}
            className="rounded-md p-1.5 text-[#4B5563] hover:bg-white disabled:opacity-35"
            title="Urungkan (Undo)"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => editor?.chain().focus().redo().run()}
            disabled={!editor?.can().redo()}
            className="rounded-md p-1.5 text-[#4B5563] hover:bg-white disabled:opacity-35"
            title="Ulangi (Redo)"
          >
            <Redo2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {imageError && (
        <div className="border-b border-[#DC2626]/20 bg-[#DC2626]/10 px-4 py-2 text-xs text-[#991b1b]">
          {imageError}
        </div>
      )}

      {/* Hidden input keeps HTML synced for Server Action submission */}
      <input type="hidden" name={name} value={htmlValue} />

      {/* WYSIWYG Canvas */}
      <EditorContent editor={editor} />

      <ModalTautanEditor
        terbuka={modalTautanTerbuka}
        urlAwal={urlTautanAktif}
        sedangEditTautan={sedangEditTautan}
        onTerapkan={handleTerapkanTautan}
        onHapusTautan={handleHapusTautan}
        onTutup={() => setModalTautanTerbuka(false)}
      />
    </div>
  );
}
