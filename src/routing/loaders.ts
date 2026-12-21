import { replace } from 'react-router-dom';
import type { LoaderFunctionArgs } from 'react-router-dom';
import { fetchCharacters } from '../api/characters';
import type { CharacterPage } from '../domain/character';
import { catalogSearch, catalogUrl, readCatalogQuery } from './urls';
import type { CatalogQuery } from './urls';

export type Result<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error' };
export interface CatalogData {
  query: CatalogQuery;
  result: Result<CharacterPage>;
}

export async function catalogLoader({ params, request }: LoaderFunctionArgs): Promise<CatalogData> {
  const url = new URL(request.url);
  const query = readCatalogQuery(params.page, url.searchParams);
  if (params.page !== String(query.page) || url.search !== catalogSearch(query.search)) {
    throw replace(catalogUrl(query));
  }
  let data: CharacterPage;
  try {
    data = await fetchCharacters(query.page, query.search, request.signal);
  } catch {
    return { query, result: { status: 'error' } };
  }
  if (query.page > 1 && data.results.length === 0) {
    throw replace(catalogUrl({ ...query, page: 1 }));
  }
  return { query, result: { status: 'success', data } };
}
