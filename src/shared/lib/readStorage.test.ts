// @vitest-environment jsdom

import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { readStorage } from './readStorage';

const KEY = 'test-numbers';
const FALLBACK = [0];

function isNumberArray(value: unknown): value is number[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'number');
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

it('returns fallback when the key does not exist', () => {
  const result = readStorage(KEY, FALLBACK, isNumberArray);

  expect(result).toBe(FALLBACK);
});

it('returns valid stored data', () => {
  localStorage.setItem(KEY, JSON.stringify([1, 2, 3]));

  const result = readStorage(KEY, FALLBACK, isNumberArray);

  expect(result).toEqual([1, 2, 3]);
});

it('returns an empty array when it is valid stored data', () => {
  localStorage.setItem(KEY, JSON.stringify([]));

  const result = readStorage(KEY, FALLBACK, isNumberArray);

  expect(result).toEqual([]);
});

it('returns fallback when JSON is malformed', () => {
  localStorage.setItem(KEY, 'broken JSON');

  const result = readStorage(KEY, FALLBACK, isNumberArray);

  expect(result).toBe(FALLBACK);
});

it.each(['{"name":"Megaton"}', '[1,"invalid",3]', 'null', '42'])(
  'returns fallback for invalid data: %s',
  (stored) => {
    localStorage.setItem(KEY, stored);

    const result = readStorage(KEY, FALLBACK, isNumberArray);

    expect(result).toBe(FALLBACK);
  },
);

it('returns fallback when storage is unavailable', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('Storage unavailable');
  });

  const result = readStorage(KEY, FALLBACK, isNumberArray);

  expect(result).toBe(FALLBACK);
});
