import { mockFetch } from '../../../mocks/mockFetch';
import { requestJson } from '../../../shared/api/requestJson';
import type { Report, Sector, Units } from '../model/types';
import { isReport, isReports } from '../model/validateReport';

export function getLocations(units: Units = 'metric', signal?: AbortSignal): Promise<Report[]> {
  return requestJson(mockFetch, `/locations?${new URLSearchParams({ units })}`, isReports, signal);
}

export async function searchSectors(query: string, signal?: AbortSignal): Promise<Sector[]> {
  const reports = await requestJson(
    mockFetch,
    `/locations?${new URLSearchParams({ q: query, units: 'metric' })}`,
    isReports,
    signal,
  );
  return reports.map(({ id, name, region, code }) => ({ id, name, region, code }));
}

export function getReport(
  id: string,
  units: Units = 'metric',
  signal?: AbortSignal,
): Promise<Report> {
  return requestJson(
    mockFetch,
    `/locations/${encodeURIComponent(id)}?${new URLSearchParams({ units })}`,
    isReport,
    signal,
  );
}

export async function searchReport(
  query: string,
  units: Units,
  signal?: AbortSignal,
): Promise<Report> {
  const normalized = query.trim().toLowerCase();
  if (!normalized) throw new Error('Enter a sector name.');
  const reports = await requestJson(
    (url, options) => mockFetch(url, options, true),
    `/locations?${new URLSearchParams({ q: query, units })}`,
    isReports,
    signal,
  );
  const exact = reports.find((report) =>
    [report.name, report.id, report.code].some((value) => value.toLowerCase() === normalized),
  );
  if (exact) return exact;
  if (reports.length === 1) return reports[0];
  if (reports.length === 0) throw new Error('Sector not found. Check the name and try again.');
  throw new Error('Several sectors match. Enter a more specific name.');
}
