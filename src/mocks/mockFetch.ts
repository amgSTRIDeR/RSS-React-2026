import { delay } from '../shared/lib/delay';
import { MOCK_DELAY_MS, MOCK_ERROR_RATE } from './config';
import { inUnits } from './convertUnits';
import { isReports } from '../features/locations/model/validateReport';

const DATA_URL = `${import.meta.env.BASE_URL}mock/locations.json`;
const LOCATION_PATH = /^\/locations(?:\/([a-z0-9-]+))?\/?$/u;

function json(
  data: unknown,
  status = 200,
  statusText = 'OK',
  headers: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(data), {
    status,
    statusText,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

function validateRequest(url: URL, method: string): 'metric' | 'imperial' | Response {
  if (method.toUpperCase() !== 'GET') {
    return json({ message: 'Method not allowed.' }, 405, 'Method Not Allowed', { Allow: 'GET' });
  }
  const units = url.searchParams.get('units') ?? 'metric';
  if (units !== 'metric' && units !== 'imperial') {
    return json({ message: 'Invalid units. Use metric or imperial.' }, 400, 'Bad Request');
  }
  return units;
}

function mockNetworkError(): Response | undefined {
  const chance = Math.random();
  if (chance >= MOCK_ERROR_RATE) return undefined;
  if (chance < 0.04) throw new TypeError('Radio contact lost. Retry the scan.');
  if (chance < 0.07)
    return json({ message: 'Radio contact lost. Retry the scan.' }, 500, 'Internal Server Error');
  return json({ message: 'Radio contact lost. Retry the scan.' }, 503, 'Service Unavailable');
}

async function fetchReports(signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(DATA_URL, { signal });
  signal?.throwIfAborted();
  if (!response.ok)
    return json(
      { message: 'Radio contact lost. Retry the scan.' },
      response.status,
      response.statusText,
    );
  try {
    return await response.json();
  } catch {
    signal?.throwIfAborted();
    return json({ message: 'Corrupted transmission.' }, 500, 'Internal Server Error');
  }
}

// Local GET-only API transport; not a general-purpose fetch polyfill.
export async function mockFetch(
  input: string | URL,
  options: RequestInit = {},
  fakeError = false,
): Promise<Response> {
  const url = new URL(input, 'http://mock.local');
  const signal = options.signal;
  await delay(MOCK_DELAY_MS, signal);
  signal?.throwIfAborted();

  const units = validateRequest(url, options.method ?? 'GET');
  if (units instanceof Response) return units;
  const match = LOCATION_PATH.exec(url.pathname);
  if (!match) return json({ message: 'Unknown endpoint.' }, 404, 'Not Found');

  if (fakeError) {
    const networkError = mockNetworkError();
    if (networkError) return networkError;
  }

  const data = await fetchReports(signal ?? undefined);
  if (data instanceof Response) return data;
  if (!isReports(data) || data.some((report) => report.units !== 'metric')) {
    return json({ message: 'Corrupted transmission.' }, 500, 'Internal Server Error');
  }
  if (match[1]) {
    const report = data.find((item) => item.id === match[1]);
    return report
      ? json(inUnits(report, units))
      : json({ message: 'Unknown sector.' }, 404, 'Not Found');
  }
  const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
  return json(
    data
      .filter((s) => `${s.name} ${s.region} ${s.code} ${s.id}`.toLowerCase().includes(q))
      .map((s) => inUnits(s, units)),
  );
}
