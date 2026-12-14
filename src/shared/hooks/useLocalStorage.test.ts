// @vitest-environment jsdom

import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

const KEY = 'test-storage';

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('writes the initial value to localStorage', () => {
  renderHook(() => useLocalStorage(KEY, [1, 2, 3]));

  expect(localStorage.getItem(KEY)).toBe('[1,2,3]');
});

it('updates localStorage when the value changes', () => {
  const { rerender } = renderHook(({ value }) => useLocalStorage(KEY, value), {
    initialProps: { value: [1, 2, 3] },
  });

  rerender({ value: [4, 5, 6] });

  expect(localStorage.getItem(KEY)).toBe('[4,5,6]');
});

it('writes to a new storage key when the key changes', () => {
  const { rerender } = renderHook(({ key }) => useLocalStorage(key, 'metric'), {
    initialProps: { key: KEY },
  });

  rerender({ key: 'another-key' });

  expect(localStorage.getItem('another-key')).toBe('"metric"');
});

it('serializes objects before storing them', () => {
  const value = {
    name: 'Megaton',
    units: 'metric',
  };

  renderHook(() => useLocalStorage(KEY, value));

  expect(localStorage.getItem(KEY)).toBe(JSON.stringify(value));
});

it('does not write again when dependencies remain unchanged', () => {
  const setItem = vi.spyOn(Storage.prototype, 'setItem');

  const { rerender } = renderHook(({ value }) => useLocalStorage(KEY, value), {
    initialProps: { value: 'metric' },
  });

  const initialCalls = setItem.mock.calls.length;

  rerender({ value: 'metric' });

  expect(setItem).toHaveBeenCalledTimes(initialCalls);
});

it('does not throw when storage is unavailable', () => {
  const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('Storage unavailable');
  });

  expect(() => {
    renderHook(() => useLocalStorage(KEY, 'metric'));
  }).not.toThrow();

  expect(setItem).toHaveBeenCalledWith(KEY, '"metric"');
});
