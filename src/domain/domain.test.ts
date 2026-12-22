import { ApiError, fetchCharacter, fetchCharacters } from '../api/characters';
import { list, rick } from '../test-fixtures/characters';

const request = vi.fn<typeof fetch>();
beforeEach(() => {
  request.mockReset();
  vi.stubGlobal('fetch', request);
});
afterEach(() => vi.unstubAllGlobals());

describe('API boundary', () => {
  it('passes an encoded search, pagination and cancellation signal', async () => {
    request.mockResolvedValueOnce(Response.json(list([rick])));
    const { signal } = new AbortController();
    expect(await fetchCharacters(2, 'Rick & Morty', signal)).toEqual(list([rick]));
    expect(request).toHaveBeenCalledWith(
      'https://rickandmortyapi.com/api/character?page=2&name=Rick+%26+Morty',
      { signal },
    );
  });

  it('distinguishes no results from server errors', async () => {
    request.mockResolvedValueOnce(Response.json({}, { status: 404 }));
    expect((await fetchCharacters(1, 'none')).results).toEqual([]);
    request.mockResolvedValueOnce(Response.json({}, { status: 503 }));
    await expect(fetchCharacters(1, '')).rejects.toBeInstanceOf(ApiError);
  });

  it('rejects unexpected JSON at both endpoints', async () => {
    request.mockResolvedValueOnce(Response.json({ info: {}, results: [] }));
    await expect(fetchCharacters(1, '')).rejects.toThrow('Invalid character list');
    request.mockResolvedValueOnce(Response.json({ name: 'Invalid' }));
    await expect(fetchCharacter(1)).rejects.toThrow('Invalid passenger file');
    request.mockResolvedValueOnce(Response.json(rick));
    expect(await fetchCharacter(1)).toEqual(rick);
  });
});
