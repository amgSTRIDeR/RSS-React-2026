export interface CatalogQuery {
  page: number;
  search: string;
}

export function positiveInteger(raw: string | null | undefined): number | null {
  if (!raw || !/^[1-9]\d*$/u.test(raw)) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : null;
}

export function readCatalogQuery(page: string | undefined, params: URLSearchParams): CatalogQuery {
  return { page: positiveInteger(page) ?? 1, search: (params.get('search') ?? '').trim() };
}

export function catalogSearch(search: string): string {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  return params.size > 0 ? `?${params.toString()}` : '';
}

export function catalogUrl({ page, search }: CatalogQuery, id?: number): string {
  const pathname = id === undefined ? `/page/${page}` : `/page/${page}/character/${id}`;
  return pathname + catalogSearch(search);
}

export const DEFAULT_CATALOG = catalogUrl({ page: 1, search: '' });
