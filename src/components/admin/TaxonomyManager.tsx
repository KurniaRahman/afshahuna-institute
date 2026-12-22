'use client';

import { useActionState, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, FolderTree, Loader2, Plus, Tag, Trash2 } from 'lucide-react';
import {
  createCategoryAction,
  createTagAction,
  deleteCategoryAction,
  deleteTagAction,
  type TaxonomyActionResult,
} from '@/lib/actions/taxonomy';
import type { CategoryItem, CategoryModule, TagItem } from '@/lib/data/taxonomy';

interface TaxonomyManagerProps {
  categories: CategoryItem[];
  tags: TagItem[];
}

const MODULE_LABELS: Record<CategoryModule, string> = {
  publikasi: 'Publikasi (Esai & Artikel)',
  katalog_kelas: 'Katalog Kelas',
  kelas_intensif: 'Kelas Intensif',
};

const initialState: TaxonomyActionResult = {};

export function TaxonomyManager({ categories, tags }: TaxonomyManagerProps) {
  const [catState, catFormAction, isCreatingCat] = useActionState(createCategoryAction, initialState);
  const [tagState, tagFormAction, isCreatingTag] = useActionState(createTagAction, initialState);
  const [selectedModule, setSelectedModule] = useState<CategoryModule>('publikasi');
  const [feedback, setFeedback] = useState<TaxonomyActionResult | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const availableParents = useMemo(
    () => categories.filter((c) => c.module === selectedModule && c.depth < 3),
    [categories, selectedModule]
  );

  const categoriesByModule = useMemo(() => {
    const grouped: Record<CategoryModule, CategoryItem[]> = {
      publikasi: [],
      katalog_kelas: [],
      kelas_intensif: [],
    };
    for (const cat of categories) {
      grouped[cat.module].push(cat);
    }
    return grouped;
  }, [categories]);

  const handleDeleteCategory = async (cat: CategoryItem) => {
    setBusyId(cat.id);
    setFeedback(null);
    const res = await deleteCategoryAction(cat.id);
    setFeedback(res);
    setBusyId(null);
  };

  const handleDeleteTag = async (tag: TagItem) => {
    setBusyId(tag.id);
    setFeedback(null);
    const res = await deleteTagAction(tag.id);
    setFeedback(res);
    setBusyId(null);
  };

  return (
    <div className="space-y-6">
      {feedback?.error && (
        <div className="flex items-center gap-2 rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 p-3 text-sm text-[#991b1b]">
          <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
          <span>{feedback.error}</span>
        </div>
      )}
      {feedback?.success && feedback.message && (
        <div className="flex items-center gap-2 rounded-lg border border-[#00A650]/30 bg-[#D1FAE5] p-3 text-sm text-[#14532D]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A650]" />
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Kolom Kiri: Manajemen Kategori (hingga 3 tingkat) */}
        <section className="space-y-6 lg:col-span-7">
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <FolderTree className="h-5 w-5 text-[#14532D]" aria-hidden="true" />
              <h2 className="font-heading text-lg font-bold text-[#111827]">
                Tambah Kategori (Maks. 3 Tingkat)
              </h2>
            </div>

            {catState.error && (
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 p-3 text-sm text-[#991b1b]">
                <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
                <span>{catState.error}</span>
              </div>
            )}
            {catState.success && catState.message && (
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#00A650]/30 bg-[#D1FAE5] p-3 text-sm text-[#14532D]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A650]" />
                <span>{catState.message}</span>
              </div>
            )}

            <form action={catFormAction} className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cat-module" className="block text-xs font-semibold text-[#111827]">
                  Modul
                </label>
                <select
                  id="cat-module"
                  name="module"
                  value={selectedModule}
                  onChange={(e) => setSelectedModule(e.target.value as CategoryModule)}
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
                >
                  <option value="publikasi">Publikasi (Esai &amp; Artikel)</option>
                  <option value="katalog_kelas">Katalog Kelas</option>
                  <option value="kelas_intensif">Kelas Intensif</option>
                </select>
              </div>

              <div>
                <label htmlFor="cat-parent" className="block text-xs font-semibold text-[#111827]">
                  Induk Kategori (Opsional)
                </label>
                <select
                  id="cat-parent"
                  name="parentId"
                  defaultValue=""
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
                >
                  <option value="">— Tanpa Induk (Level 1) —</option>
                  {availableParents.map((parent) => (
                    <option key={parent.id} value={parent.id}>
                      {'— '.repeat(parent.depth - 1)}
                      {parent.name} (Level {parent.depth})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="cat-name" className="block text-xs font-semibold text-[#111827]">
                  Nama Kategori
                </label>
                <input
                  id="cat-name"
                  name="name"
                  type="text"
                  required
                  placeholder="Misal: Kajian Filologi"
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label htmlFor="cat-slug" className="block text-xs font-semibold text-[#111827]">
                    Slug (Opsional)
                  </label>
                  <input
                    id="cat-slug"
                    name="slug"
                    type="text"
                    placeholder="otomatis"
                    className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cat-order" className="block text-xs font-semibold text-[#111827]">
                    Urutan
                  </label>
                  <input
                    id="cat-order"
                    name="sortOrder"
                    type="number"
                    min={0}
                    defaultValue={0}
                    className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-2.5 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={isCreatingCat}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0f3f22] disabled:opacity-60"
                >
                  {isCreatingCat ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  <span>Simpan Kategori</span>
                </button>
              </div>
            </form>
          </div>

          {/* Hierarki Kategori per Modul */}
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
            <h2 className="font-heading text-lg font-bold text-[#111827]">
              Struktur Hierarki Kategori ({categories.length})
            </h2>

            <div className="mt-4 space-y-5">
              {(Object.keys(MODULE_LABELS) as CategoryModule[]).map((mod) => {
                const items = categoriesByModule[mod];
                return (
                  <div key={mod} className="rounded-lg border border-[#E5E7EB] bg-[#F4F7F5] p-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#14532D]">
                      {MODULE_LABELS[mod]} ({items.length})
                    </h3>
                    {items.length === 0 ? (
                      <p className="mt-2 text-xs text-[#4B5563]">Belum ada kategori.</p>
                    ) : (
                      <ul className="mt-2 divide-y divide-[#E5E7EB] rounded-lg border border-[#E5E7EB] bg-white">
                        {items.map((cat) => (
                          <li
                            key={cat.id}
                            className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
                          >
                            <div
                              className="min-w-0 flex-1"
                              style={{ paddingLeft: `${(cat.depth - 1) * 18}px` }}
                            >
                              <div className="flex items-center gap-2">
                                {cat.depth > 1 && (
                                  <span className="text-xs text-[#4B5563]">└</span>
                                )}
                                <span className="font-semibold text-[#111827]">{cat.name}</span>
                                <span className="rounded bg-[#D1FAE5] px-1.5 py-0.5 text-[10px] font-semibold text-[#14532D]">
                                  L{cat.depth}
                                </span>
                              </div>
                              <p className="text-xs text-[#4B5563]">
                                /{cat.slug} • urutan: {cat.sortOrder}
                              </p>
                            </div>

                            <button
                              type="button"
                              disabled={busyId === cat.id}
                              onClick={() => handleDeleteCategory(cat)}
                              aria-label={`Hapus kategori ${cat.name}`}
                              className="rounded-md p-1.5 text-[#DC2626] hover:bg-[#DC2626]/10 disabled:opacity-50"
                            >
                              {busyId === cat.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Kolom Kanan: Manajemen Tag */}
        <section className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Tag className="h-5 w-5 text-[#14532D]" aria-hidden="true" />
              <h2 className="font-heading text-lg font-bold text-[#111827]">Tambah Tag Topik</h2>
            </div>

            {tagState.error && (
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 p-3 text-sm text-[#991b1b]">
                <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
                <span>{tagState.error}</span>
              </div>
            )}
            {tagState.success && tagState.message && (
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#00A650]/30 bg-[#D1FAE5] p-3 text-sm text-[#14532D]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A650]" />
                <span>{tagState.message}</span>
              </div>
            )}

            <form action={tagFormAction} className="mt-4 space-y-3">
              <div>
                <label htmlFor="tag-name" className="block text-xs font-semibold text-[#111827]">
                  Nama Tag
                </label>
                <input
                  id="tag-name"
                  name="name"
                  type="text"
                  required
                  placeholder="Misal: Nahwu Shorof"
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="tag-slug" className="block text-xs font-semibold text-[#111827]">
                  Slug Tag (Opsional)
                </label>
                <input
                  id="tag-slug"
                  name="slug"
                  type="text"
                  placeholder="otomatis dari nama"
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isCreatingTag}
                className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0f3f22] disabled:opacity-60"
              >
                {isCreatingTag ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                <span>Tambah Tag</span>
              </button>
            </form>
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
            <h2 className="font-heading text-lg font-bold text-[#111827]">
              Daftar Tag Publikasi ({tags.length})
            </h2>

            {tags.length === 0 ? (
              <p className="mt-3 text-sm text-[#4B5563]">Belum ada tag.</p>
            ) : (
              <ul className="mt-4 divide-y divide-[#E5E7EB]">
                {tags.map((tag) => (
                  <li key={tag.id} className="flex items-center justify-between py-2.5 text-sm">
                    <div>
                      <span className="font-medium text-[#111827]">#{tag.name}</span>
                      <span className="ml-2 text-xs text-[#4B5563]">({tag.slug})</span>
                    </div>
                    <button
                      type="button"
                      disabled={busyId === tag.id}
                      onClick={() => handleDeleteTag(tag)}
                      aria-label={`Hapus tag ${tag.name}`}
                      className="rounded-md p-1.5 text-[#DC2626] hover:bg-[#DC2626]/10 disabled:opacity-50"
                    >
                      {busyId === tag.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
