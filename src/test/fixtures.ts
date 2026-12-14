import type { Report, SavedLocation } from '../features/locations/model/types';

export function makeReport(overrides: Partial<Report> = {}): Report {
  return {
    id: 'megaton',
    name: 'Megaton',
    region: 'Capital Wasteland',
    code: 'CW-01',
    units: 'metric',
    temperature: 32,
    weather: 'Dust storm',
    wind: 28,
    visibility: 5,
    radiation: 18,
    contamination: 37,
    threats: [
      {
        name: 'Raiders',
        detail: 'Hostile activity',
        severity: 'moderate',
        kind: 'raider',
      },
    ],
    ...overrides,
  };
}

export function makeLocation(
  overrides: Partial<SavedLocation> = {},
  report: Report = makeReport(),
): SavedLocation {
  const { id, name, region, code, units, ...weather } = report;

  return {
    id,
    name,
    region,
    code,
    units,
    status: 'success',
    weather: { ...weather, fetchedAt: 1000 },
    ...overrides,
  };
}

export function freezeLocations(locations: SavedLocation[]): SavedLocation[] {
  for (const location of locations) {
    if (location.weather) {
      for (const threat of location.weather.threats) {
        Object.freeze(threat);
      }

      Object.freeze(location.weather.threats);
      Object.freeze(location.weather);
    }

    Object.freeze(location);
  }

  Object.freeze(locations);

  return locations;
}
