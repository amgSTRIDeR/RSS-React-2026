import { fireEvent, screen, within } from '@testing-library/react';
import { vi } from 'vitest';
import { getLocations, getReport, searchReport } from '../features/locations/api/locationsApi';
import type { Units } from '../features/locations/model/types';
import { makeReport } from './fixtures';

export const SAVED_KEY = 'saved-locations';

export function makeDiamondReport() {
  return makeReport({
    id: 'diamond-city',
    name: 'Diamond City',
    region: 'The Commonwealth',
    code: 'CM-02',
    temperature: 23,
    threats: [],
  });
}

export function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

export function resetAppMocks() {
  localStorage.clear();
  vi.mocked(getLocations).mockReset().mockResolvedValue([makeReport(), makeDiamondReport()]);
  vi.mocked(searchReport).mockReset().mockResolvedValue(makeReport());
  vi.mocked(getReport).mockReset().mockResolvedValue(makeReport());
}

export function reportPanel() {
  return within(screen.getByRole('region', { name: /surface report/iu }));
}

export function savedList() {
  return within(screen.getByRole('list', { name: /saved sectors/iu }));
}

export function submitSearch(query = 'Megaton', units: Units = 'metric') {
  fireEvent.change(screen.getByLabelText(/find a sector/iu), {
    target: { value: query },
  });
  fireEvent.change(screen.getByRole('combobox', { name: /units/iu }), {
    target: { value: units },
  });
  fireEvent.click(screen.getByRole('button', { name: /^search$/iu }));
}

export async function saveCurrent(name = 'Megaton') {
  await reportPanel().findByRole('heading', { name });
  fireEvent.click(screen.getByRole('button', { name: /save sector/iu }));
}

export function refreshButton(name = 'Megaton') {
  return savedList().getByRole('button', {
    name: new RegExp(`^refresh ${name}$`, 'iu'),
  });
}

export function removeButton(name = 'Megaton') {
  return savedList().getByRole('button', {
    name: new RegExp(`^remove ${name}$`, 'iu'),
  });
}

export function savedRow(name = 'Megaton') {
  const row = removeButton(name).closest('li');
  if (!row) throw new Error(`Saved row not found: ${name}`);
  return row;
}

export function readSaved(): unknown {
  return JSON.parse(localStorage.getItem(SAVED_KEY) ?? 'null');
}
