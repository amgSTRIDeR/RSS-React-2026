import type { Character, CharacterPage } from '../domain/character';

const API = 'https://rickandmortyapi.com/api/character';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isLocation(value: unknown): value is Character['origin'] {
  return isRecord(value) && typeof value.name === 'string' && typeof value.url === 'string';
}

function isCharacter(value: unknown): value is Character {
  return (
    isRecord(value) &&
    typeof value.id === 'number' &&
    typeof value.name === 'string' &&
    (value.status === 'Alive' || value.status === 'Dead' || value.status === 'unknown') &&
    typeof value.species === 'string' &&
    typeof value.type === 'string' &&
    typeof value.gender === 'string' &&
    isLocation(value.origin) &&
    isLocation(value.location) &&
    typeof value.image === 'string' &&
    Array.isArray(value.episode) &&
    value.episode.every((episode: unknown) => typeof episode === 'string')
  );
}

function isCharacterPage(value: unknown): value is CharacterPage {
  if (!isRecord(value) || !isRecord(value.info) || !Array.isArray(value.results)) return false;

  const { info } = value;
  return (
    typeof info.count === 'number' &&
    typeof info.pages === 'number' &&
    (info.next === null || typeof info.next === 'string') &&
    (info.prev === null || typeof info.prev === 'string') &&
    value.results.every(isCharacter)
  );
}

async function readResponse(url: string, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new ApiError(response.status, 'The Federation database is temporarily unavailable.');
  }

  const data: unknown = await response.json();
  return data;
}

export async function fetchCharacters(
  page: number,
  search: string,
  signal?: AbortSignal,
): Promise<CharacterPage> {
  const params = new URLSearchParams({ page: String(page) });
  if (search) params.set('name', search);
  const url = `${API}?${params.toString()}`;

  try {
    const data = await readResponse(url, signal);
    if (!isCharacterPage(data)) throw new Error('Invalid character list response.');
    return data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return { info: { count: 0, pages: 0, next: null, prev: null }, results: [] };
    }
    throw error;
  }
}

export async function fetchCharacter(id: number, signal?: AbortSignal): Promise<Character> {
  const data = await readResponse(`${API}/${id}`, signal);
  if (!isCharacter(data)) throw new Error('Invalid passenger file response.');
  return data;
}
