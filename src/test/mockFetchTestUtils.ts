import { vi } from 'vitest';
import { makeReport } from './fixtures';
import { mockFetch } from '../mocks/mockFetch';
import { MOCK_DELAY_MS } from '../mocks/config';

export const NETWORK_ERROR = 'Radio contact lost. Retry the scan.';
export const CORRUPTED_DATA = 'Corrupted transmission.';

export const megaton = makeReport();

export const diamondCity = makeReport({
  id: 'diamond-city',
  name: 'Diamond City',
  region: 'The Commonwealth',
  code: 'CM-02',
  temperature: 20,
});

export const reports = [megaton, diamondCity];

export const fetchMock = vi.fn<typeof fetch>();

export function jsonResponse(data: unknown): Response {
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function runRequest(
  url = '/locations',
  options: RequestInit = {},
  fakeError = false,
): Promise<Response> {
  const pending = mockFetch(url, options, fakeError);

  await vi.advanceTimersByTimeAsync(MOCK_DELAY_MS);

  return pending;
}

export function setupMockFetch(): void {
  vi.useFakeTimers();

  fetchMock.mockReset();
  fetchMock.mockImplementation(() => {
    return Promise.resolve(jsonResponse(reports));
  });

  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(Math, 'random').mockReturnValue(0.5);
}

export function cleanupMockFetch(): void {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
}
