import type { SavedLocation, Threat, Status } from './types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isStatus(value: unknown): value is Status {
  return value === 'idle' || value === 'loading' || value === 'success' || value === 'error';
}

function isThreat(value: unknown): value is Threat {
  if (!isRecord(value)) return false;

  return (
    typeof value.name === 'string' &&
    typeof value.detail === 'string' &&
    (value.severity === 'low' ||
      value.severity === 'moderate' ||
      value.severity === 'high' ||
      value.severity === 'critical') &&
    (value.kind === 'raider' || value.kind === 'creature')
  );
}

function isWeather(value: unknown): value is NonNullable<SavedLocation['weather']> {
  if (!isRecord(value)) return false;

  return (
    isNumber(value.temperature) &&
    typeof value.weather === 'string' &&
    isNumber(value.wind) &&
    isNumber(value.visibility) &&
    isNumber(value.radiation) &&
    isNumber(value.contamination) &&
    isNumber(value.fetchedAt) &&
    Number.isFinite(new Date(value.fetchedAt).getTime()) &&
    Array.isArray(value.threats) &&
    value.threats.every(isThreat)
  );
}

export function isSavedLocation(value: unknown): value is SavedLocation {
  if (!isRecord(value)) return false;

  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.region === 'string' &&
    typeof value.code === 'string' &&
    (value.units === 'metric' || value.units === 'imperial') &&
    isStatus(value.status) &&
    (value.error === undefined || typeof value.error === 'string') &&
    (value.weather === undefined || isWeather(value.weather))
  );
}

export function isSavedLocations(value: unknown): value is SavedLocation[] {
  return Array.isArray(value) && value.every((location) => isSavedLocation(location));
}
