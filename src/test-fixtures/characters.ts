import type { Character, CharacterPage } from '../domain/character';

export function character(
  id: number,
  name: string,
  status: Character['status'] = 'Alive',
): Character {
  return {
    id,
    name,
    status,
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'Earth', url: '' },
    location: { name: 'Citadel of Ricks', url: '' },
    image: `https://rickandmortyapi.com/api/character/avatar/${id}.jpeg`,
    episode: ['https://rickandmortyapi.com/api/episode/1'],
  };
}

export const rick = character(1, 'Rick Sanchez');
export const morty = character(2, 'Morty Smith');
export const abradolf = character(21, 'Abradolf Lincler', 'unknown');
export const pickle = character(265, 'Pickle Rick');
export const extraRick = character(300, 'Space Rick');
export const characters = [rick, morty, abradolf, pickle, extraRick];

export function list(results: Character[], pages = 1, count = results.length): CharacterPage {
  return { info: { count, pages, prev: null, next: null }, results };
}

export function mockApi(url: URL): { status: number; data: unknown } {
  const id = url.pathname.match(/\/character\/(\d+)$/u)?.[1];
  if (id) {
    const match = characters.find((entry) => entry.id === Number(id));
    return match ? { status: 200, data: match } : { status: 404, data: { error: 'Not found' } };
  }
  const page = Number(url.searchParams.get('page') ?? 1);
  const search = url.searchParams.get('name');
  if (search) {
    const matches = characters.filter((entry) =>
      entry.name.toLowerCase().includes(search.toLowerCase()),
    );
    const pages = Math.ceil(matches.length / 2);
    const results = matches.slice((page - 1) * 2, page * 2);
    return results.length > 0
      ? { status: 200, data: list(results, pages, matches.length) }
      : { status: 404, data: { error: 'No results' } };
  }
  if (page === 1) return { status: 200, data: list([rick, morty], 2, 21) };
  if (page === 2) return { status: 200, data: list([abradolf, pickle], 2, 21) };
  return { status: 404, data: { error: 'No results' } };
}
