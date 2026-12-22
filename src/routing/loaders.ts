import { replace } from 'react-router-dom';
import type { LoaderFunctionArgs, ShouldRevalidateFunctionArgs } from 'react-router-dom';
import { ApiError, fetchCharacter, fetchCharacters } from '../api/characters';
import { catalogSearch, catalogUrl, positiveInteger, readCatalogQuery } from './urls';
import type { CatalogQuery } from './urls';
import type { Character, CharacterPage } from '../domain/character';

export type Result<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; notFound?: boolean };

export interface CatalogData {
  query: CatalogQuery;
  result: Result<CharacterPage>;
}

export async function catalogLoader({ params, request }: LoaderFunctionArgs): Promise<CatalogData> {
  const url = new URL(request.url);
  const query = readCatalogQuery(params.page, url.searchParams);
  const id = positiveInteger(params.id);
  if (params.page !== String(query.page) || url.search !== catalogSearch(query.search)) {
    throw replace(catalogUrl(query, id ?? undefined));
  }
  let data: CharacterPage;
  try {
    data = await fetchCharacters(query.page, query.search, request.signal);
  } catch {
    return { query, result: { status: 'error' } };
  }
  if (query.page > 1 && data.results.length === 0) {
    throw replace(catalogUrl({ ...query, page: 1 }, id ?? undefined));
  }
  return { query, result: { status: 'success', data } };
}

export function shouldReloadCatalog({
  currentParams,
  nextParams,
  currentUrl,
  nextUrl,
  defaultShouldRevalidate,
}: ShouldRevalidateFunctionArgs) {
  if (
    currentParams.page === nextParams.page &&
    currentUrl.search === nextUrl.search &&
    currentUrl.pathname !== nextUrl.pathname
  )
    return false;
  return defaultShouldRevalidate;
}

export type DetailData = { id: number | null; result: Result<Character> };

export async function detailLoader({ params, request }: LoaderFunctionArgs): Promise<DetailData> {
  const id = positiveInteger(params.id);
  if (id === null) return { id, result: { status: 'error', notFound: true } };
  try {
    return { id, result: { status: 'success', data: await fetchCharacter(id, request.signal) } };
  } catch (error) {
    return {
      id,
      result: { status: 'error', notFound: error instanceof ApiError && error.status === 404 },
    };
  }
}
