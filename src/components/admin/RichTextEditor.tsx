'use client';

import { useRef, useState } from 'react';
import {
  Bold,
  Eye,
  Heading2,
  Heading3,
  Italic,
  Languages,
  Link2,
  List,
  ListOrdered,
  Quote,
  Code2,
} from 'lucide-react';

interface RichTextEditorProps {
  name: string;
  defaultValue?: string;
}

export function RichTextEditor({ name, defaultValue = '' }: RichTextEditorProps) {
  const [value, setValue] = useState(defaultValue);
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const insertSnippet = (before: string, after = '', fallbackText = '') => {
    const textarea = textareaRef.current;
    if (!textarea) {
      setValue((prev) => `${prev}\n${before}${fallbackText}${after}`);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = value.slice(start, end) || fallbackText;
    const updated =
      value.slice(0, start) + before + selected + after + value.slice(end);
    setValue(updated);

    requestAnimationFrame(() => {
      textarea.focus();
      const cursorPos = start + before.length + selected.length;
      textarea.setSelectionRange(cursorPos, cursorPos);
    });
  };

  const insertArabicRtlBlock = () => {
    insertSnippet(
      '\n<blockquote dir="rtl" class="arabic-text rounded-lg border-r-4 border-[#14532D] bg-[#F4F7F5] p-4 my-4">\n  ',
      '\n</blockquote>\n',
      'اَلْعِلْمُ نُورٌ وَنُورُ اللَّهِ لَا يُهْدَى لِعَاصٍ'
    );
  };

  const insertLink = () => {
    const url = window.prompt('Masukkan URL tautan (https://...):', 'https://');
    if (!url) return;
    insertSnippet(`<a href="${url}" target="_blank" rel="noopener noreferrer">`, '</a>', 'Teks Tautan');
  };

  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] bg-[#F4F7F5] px-3 py-2">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => insertSnippet('<h2>', '</h2>', 'Subjudul Kajian')}
            title="Heading 2"
            className="rounded p-1.5 text-[#111827] hover:bg-white"
          >
            <Heading2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('<h3>', '</h3>', 'Sub-bagian')}
            title="Heading 3"
            className="rounded p-1.5 text-[#111827] hover:bg-white"
          >
            <Heading3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('<strong>', '</strong>', 'teks tebal')}
            title="Tebal"
            className="rounded p-1.5 text-[#111827] hover:bg-white"
          >
            <Bold className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('<em>', '</em>', 'teks miring')}
            title="Miring"
            className="rounded p-1.5 text-[#111827] hover:bg-white"
          >
            <Italic className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('<blockquote><p>', '</p></blockquote>', 'Kutipan')}
            title="Kutipan"
            className="rounded p-1.5 text-[#111827] hover:bg-white"
          >
            <Quote className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('<ul>\n  <li>', '</li>\n</ul>', 'Poin daftar')}
            title="Daftar Bullet"
            className="rounded p-1.5 text-[#111827] hover:bg-white"
          >
            <List className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('<ol>\n  <li>', '</li>\n</ol>', 'Poin bernomor')}
            title="Daftar Bernomor"
            className="rounded p-1.5 text-[#111827] hover:bg-white"
          >
            <ListOrdered className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={insertLink}
            title="Sisipkan Tautan"
            className="rounded p-1.5 text-[#111827] hover:bg-white"
          >
            <Link2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={insertArabicRtlBlock}
            className="ml-1 inline-flex items-center gap-1 rounded-md bg-[#14532D] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#0f3f22]"
          >
            <Languages className="h-3.5 w-3.5" aria-hidden="true" />
            <span>+ Blok Arab RTL</span>
          </button>
        </div>

        <div className="flex items-center rounded-lg border border-[#E5E7EB] bg-white p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode('edit')}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
              mode === 'edit' ? 'bg-[#14532D] text-white' : 'text-[#4B5563]'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Editor</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('preview')}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
              mode === 'preview' ? 'bg-[#14532D] text-white' : 'text-[#4B5563]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Pratinjau</span>
          </button>
        </div>
      </div>

      {/* Hidden input keeps form value synced even when user submits while in preview tab */}
      <input type="hidden" name={name} value={value} />

      {mode === 'edit' ? (
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          rows={16}
          required
          placeholder="<p>Tuliskan naskah esai, berita keilmuan, atau kajian di sini. Gunakan tombol '+ Blok Arab RTL' untuk menyisipkan kutipan berbahasa Arab.</p>"
          className="w-full resize-y bg-white p-4 font-mono text-sm leading-relaxed text-[#111827] focus:outline-none"
        />
      ) : (
        <div
          className="article-prose min-h-[340px] p-5 text-[#111827]"
          dangerouslySetInnerHTML={{ __html: value || '<p class="text-[#4B5563]">Belum ada konten.</p>' }}
        />
      )}
    </div>
  );
}
