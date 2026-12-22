import { asc } from 'drizzle-orm';
import { db } from '@/db';
import { categories, tags } from '@/db/schema';

export type CategoryModule = 'publikasi' | 'katalog_kelas' | 'kelas_intensif';

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  module: CategoryModule;
  parentId: string | null;
  sortOrder: number;
  depth: number;
}

export interface TagItem {
  id: string;
  name: string;
  slug: string;
}

/**
 * Computes 1-based depth for every category (1 = root, 2 = child, 3 = grandchild)
 * and returns a flat list ordered parent-before-child for selects and tree views.
 */
export function buildCategoryHierarchy(
  rows: Array<{
    id: string;
    name: string;
    slug: string;
    module: CategoryModule;
    parentId: string | null;
    sortOrder: number;
  }>
): CategoryItem[] {
  const byId = new Map(rows.map((r) => [r.id, r]));
  const depthCache = new Map<string, number>();

  const computeDepth = (id: string, visited = new Set<string>()): number => {
    const cached = depthCache.get(id);
    if (cached !== undefined) return cached;
    if (visited.has(id)) return 1;
    visited.add(id);

    const row = byId.get(id);
    if (!row || !row.parentId || !byId.has(row.parentId)) {
      depthCache.set(id, 1);
      return 1;
    }

    const depth = computeDepth(row.parentId, visited) + 1;
    depthCache.set(id, depth);
    return depth;
  };

  const childrenByParent = new Map<string | null, typeof rows>();
  for (const row of rows) {
    const key = row.parentId && byId.has(row.parentId) ? row.parentId : null;
    const list = childrenByParent.get(key) ?? [];
    list.push(row);
    childrenByParent.set(key, list);
  }

  for (const list of childrenByParent.values()) {
    list.sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  }

  const ordered: CategoryItem[] = [];
  const visit = (parentId: string | null) => {
    const children = childrenByParent.get(parentId) ?? [];
    for (const child of children) {
      ordered.push({
        ...child,
        depth: computeDepth(child.id),
      });
      visit(child.id);
    }
  };

  visit(null);
  return ordered;
}

export async function getTaxonomyData(): Promise<{
  categories: CategoryItem[];
  tags: TagItem[];
}> {
  if (!db) {
    return { categories: [], tags: [] };
  }

  try {
    const [catRows, tagRows] = await Promise.all([
      db
        .select({
          id: categories.id,
          name: categories.name,
          slug: categories.slug,
          module: categories.module,
          parentId: categories.parentId,
          sortOrder: categories.sortOrder,
        })
        .from(categories)
        .orderBy(asc(categories.sortOrder), asc(categories.name)),
      db
        .select({
          id: tags.id,
          name: tags.name,
          slug: tags.slug,
        })
        .from(tags)
        .orderBy(asc(tags.name)),
    ]);

    return {
      categories: buildCategoryHierarchy(catRows),
      tags: tagRows,
    };
  } catch {
    return { categories: [], tags: [] };
  }
}
