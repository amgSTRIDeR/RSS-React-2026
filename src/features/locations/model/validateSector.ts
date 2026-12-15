import type { Sector } from './types';

export function isSector(value: unknown): value is Sector {
  if (!value || typeof value !== 'object') return false;
  const o = value as Record<string, unknown>;
  return (
    typeof o.id === 'string' &&
    /^[a-z0-9-]+$/u.test(o.id) &&
    ['name', 'region', 'code'].every((key) => typeof o[key] === 'string')
  );
}

export function isSectors(value: unknown): value is Sector[] {
  return Array.isArray(value) && value.every((sector) => isSector(sector));
}
