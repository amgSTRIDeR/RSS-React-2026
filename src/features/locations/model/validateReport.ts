import type { Report, Severity } from './types';
import { isSector } from './validateSector';

const levels: Severity[] = ['low', 'moderate', 'high', 'critical'];
const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);

export function isReport(value: unknown): value is Report {
  if (!isSector(value)) return false;
  const o = value as unknown as Record<string, unknown>;

  const nonnegative = (n: unknown): boolean => finite(n) && n >= 0;

  return (
    (o.units === 'metric' || o.units === 'imperial') &&
    typeof o.weather === 'string' &&
    finite(o.temperature) &&
    ['wind', 'visibility', 'radiation', 'contamination'].every((k) => nonnegative(o[k])) &&
    Number(o.radiation) <= 100 &&
    Number(o.contamination) <= 100 &&
    Array.isArray(o.threats) &&
    o.threats.every((t: unknown) => {
      if (!t || typeof t !== 'object') return false;
      const threat = t as Record<string, unknown>;
      return (
        typeof threat.name === 'string' &&
        typeof threat.detail === 'string' &&
        levels.some((level) => level === threat.severity) &&
        (threat.kind === 'raider' || threat.kind === 'creature')
      );
    })
  );
}

export function isReports(value: unknown): value is Report[] {
  return (
    Array.isArray(value) &&
    value.every((report) => isReport(report)) &&
    new Set(value.map((report) => report.id)).size === value.length
  );
}
