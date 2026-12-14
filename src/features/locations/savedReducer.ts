import type { Report, SavedAction, SavedLocation } from './model/types';

export function initSaved(locations: SavedLocation[]): SavedLocation[] {
  return locations.map(({ error: _error, ...location }) => ({
    ...location,
    status: 'idle',
  }));
}

export function toSavedLocation(report: Report, fetchedAt: number): SavedLocation {
  return {
    id: report.id,
    name: report.name,
    units: report.units,
    region: report.region,
    code: report.code,
    status: 'success',
    weather: {
      temperature: report.temperature,
      weather: report.weather,
      wind: report.wind,
      visibility: report.visibility,
      radiation: report.radiation,
      contamination: report.contamination,
      threats: report.threats,
      fetchedAt,
    },
  };
}

function addSavedLocation(
  locations: SavedLocation[],
  savedLocation: SavedLocation,
): SavedLocation[] {
  const exists = locations.some((location) => location.id === savedLocation.id);

  if (exists) return locations;

  return [...locations, savedLocation];
}

function removeSavedLocation(locations: SavedLocation[], id: string): SavedLocation[] {
  return locations.filter((location) => location.id !== id);
}

function refreshSavedLocation(locations: SavedLocation[], id: string): SavedLocation[] {
  return locations.map((location) => {
    if (location.id !== id || location.status === 'loading') {
      return location;
    }

    const { error: _error, ...rest } = location;

    return {
      ...rest,
      status: 'loading',
    };
  });
}

function setSavedLocationSuccess(
  locations: SavedLocation[],
  action: Extract<SavedAction, { type: 'success' }>,
): SavedLocation[] {
  return locations.map((location) => {
    if (location.id !== action.id || location.status !== 'loading') {
      return location;
    }

    return toSavedLocation(action.report, action.fetchedAt);
  });
}

function setSavedLocationError(
  locations: SavedLocation[],
  action: Extract<SavedAction, { type: 'error' }>,
): SavedLocation[] {
  return locations.map((location) => {
    if (location.id !== action.id || location.status !== 'loading') {
      return location;
    }

    return {
      ...location,
      status: 'error',
      error: action.message,
    };
  });
}

export function savedReducer(locations: SavedLocation[], action: SavedAction): SavedLocation[] {
  switch (action.type) {
    case 'add':
      return addSavedLocation(locations, action.savedLocation);
    case 'remove':
      return removeSavedLocation(locations, action.id);
    case 'refresh':
      return refreshSavedLocation(locations, action.id);
    case 'success':
      return setSavedLocationSuccess(locations, action);
    case 'error':
      return setSavedLocationError(locations, action);
    default:
      return locations;
  }
}
