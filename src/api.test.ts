import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchItems, parseItems } from './api';

afterEach(() => {
  vi.unstubAllGlobals();
});
describe('OpenDota adapter', () => {
  it('validates and normalizes data', () => {
    expect(() => parseItems(null)).toThrow();
    const result = parseItems({
      boots: {
        dname: 'Boots',
        img: '/apps/dota2/images/boots.png',
        cost: 500,
        attrib: [{ display: '+{value} speed', value: '45' }],
      },
      recipe_test: { dname: 'Recipe', img: '/apps/dota2/a.png', cost: 10 },
      invalid: { dname: 'Invalid', img: 'https://bad.example', cost: 1 },
    });
    expect(result.boots.attributes).toEqual(['+45 speed']);
    expect(Object.keys(result)).toEqual(['boots']);
  });

  it('handles failed and empty responses', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce({ ok: true, json: () => ({}) });
    vi.stubGlobal('fetch', fetchMock);
    await expect(fetchItems()).rejects.toThrow('unavailable');
    await expect(fetchItems()).rejects.toThrow('Empty');
  });
});
