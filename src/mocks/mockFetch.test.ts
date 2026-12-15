import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { mockFetch } from './mockFetch';
import { MOCK_DELAY_MS } from './config';
import {
  cleanupMockFetch,
  diamondCity,
  fetchMock,
  megaton,
  reports,
  runRequest,
  setupMockFetch,
} from '../test/mockFetchTestUtils';

beforeEach(() => {
  setupMockFetch();
});

afterEach(() => {
  cleanupMockFetch();
});

it('waits for the configured delay before fetching data', async () => {
  const pending = mockFetch('/locations');

  expect(fetchMock).not.toHaveBeenCalled();

  await vi.advanceTimersByTimeAsync(MOCK_DELAY_MS - 1);

  expect(fetchMock).not.toHaveBeenCalled();

  await vi.advanceTimersByTimeAsync(1);

  const response = await pending;

  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(response.ok).toBe(true);
});

it('returns all locations in metric units by default', async () => {
  const response = await runRequest();

  expect(response.status).toBe(200);
  expect(response.headers.get('Content-Type')).toBe('application/json');
  expect(await response.json()).toEqual(reports);

  expect(fetchMock).toHaveBeenCalledWith(`${import.meta.env.BASE_URL}mock/locations.json`, {
    signal: undefined,
  });
});

it.each([
  { query: '  MEGATON  ', report: megaton },
  { query: 'capital wasteland', report: megaton },
  { query: 'cw-01', report: megaton },
  { query: 'diamond-city', report: diamondCity },
])('filters locations by "$query"', async ({ query, report }) => {
  const response = await runRequest(`/locations?q=${encodeURIComponent(query)}`);

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual([report]);
});

it('returns an empty array when no locations match', async () => {
  const response = await runRequest('/locations?q=unknown');

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual([]);
});

it('returns a location by id', async () => {
  const response = await runRequest('/locations/megaton');

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual(megaton);
});

it('returns 404 for an unknown location id', async () => {
  const response = await runRequest('/locations/unknown');

  expect(response.status).toBe(404);
  expect(await response.json()).toEqual({
    message: 'Unknown sector.',
  });
});

it('converts a location to imperial units', async () => {
  const response = await runRequest('/locations/diamond-city?units=imperial');

  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({
    id: diamondCity.id,
    units: 'imperial',
    temperature: 68,
    radiation: diamondCity.radiation,
    contamination: diamondCity.contamination,
    threats: diamondCity.threats,
  });
});

it('rejects unsupported HTTP methods', async () => {
  const response = await runRequest('/locations', {
    method: 'POST',
  });

  expect(response.status).toBe(405);
  expect(response.headers.get('Allow')).toBe('GET');
  expect(await response.json()).toEqual({
    message: 'Method not allowed.',
  });
  expect(fetchMock).not.toHaveBeenCalled();
});

it('rejects invalid units', async () => {
  const response = await runRequest('/locations?units=kelvin');

  expect(response.status).toBe(400);
  expect(await response.json()).toEqual({
    message: 'Invalid units. Use metric or imperial.',
  });
  expect(fetchMock).not.toHaveBeenCalled();
});

it('rejects unknown endpoints', async () => {
  const response = await runRequest('/unknown');

  expect(response.status).toBe(404);
  expect(await response.json()).toEqual({
    message: 'Unknown endpoint.',
  });
  expect(fetchMock).not.toHaveBeenCalled();
});
