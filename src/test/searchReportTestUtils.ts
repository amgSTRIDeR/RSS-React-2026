import { vi } from 'vitest';
import { searchReport } from '../features/locations/api/locationsApi';
import type { Report, SearchRequest } from '../features/locations/model/types';
import { makeReport } from './fixtures';

export const request: SearchRequest = {
  query: 'Megaton',
  units: 'metric',
};

export const FALLBACK_ERROR = 'Unable to receive field report.';

export function deferredReport() {
  let resolve!: (report: Report) => void;
  let reject!: (reason: unknown) => void;

  const promise = new Promise<Report>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

export function resetSearchReportMock(): void {
  vi.mocked(searchReport).mockReset();
  vi.mocked(searchReport).mockResolvedValue(makeReport());
}
