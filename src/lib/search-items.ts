import type { Calculator } from '@/types/calculator';

export type SearchItem = Pick<Calculator, 'slug' | 'name' | 'description'> & {
  keywords?: string[];
};

// Los filtros cliente hacen `haystack.toLowerCase().includes(q)` sobre name + description + keywords: quitar keywords repetidas o ya contenidas en name/description no cambia los resultados y achica el payload RSC.
export function toSearchItem({
  slug,
  name,
  description,
  keywords,
}: Pick<Calculator, 'slug' | 'name' | 'description' | 'keywords'>): SearchItem {
  const base = `${name} ${description}`.toLowerCase();
  const kw = [...new Set((keywords ?? []).map((k) => k.toLowerCase()))].filter(
    (k) => !base.includes(k),
  );
  return kw.length ? { slug, name, description, keywords: kw } : { slug, name, description };
}
