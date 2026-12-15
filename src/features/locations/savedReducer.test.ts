import { describe, expect, it } from 'vitest';
import { savedReducer } from './savedReducer';
import type { Report } from './model/types';
import { freezeLocations, makeLocation, makeReport } from '../../test/fixtures';

const diamondCityOverrides: Partial<Report> = {
  id: 'diamond-city',
  name: 'Diamond City',
  region: 'The Commonwealth',
  code: 'CM-02',
  units: 'imperial',
  temperature: 73.4,
};

const nonLoadingStatuses = ['idle', 'success', 'error'] as const;

describe('savedReducer: add', () => {
  it('appends a new location without mutating existing state', () => {
    const megaton = makeLocation();
    const diamondCity = makeLocation({}, makeReport(diamondCityOverrides));
    const locations = freezeLocations([megaton]);

    const result = savedReducer(locations, {
      type: 'add',
      savedLocation: diamondCity,
    });

    expect(result).toEqual([megaton, diamondCity]);
    expect(result).not.toBe(locations);
    expect(result[0]).toBe(megaton);
    expect(locations).toEqual([megaton]);
  });

  it('returns the same array when the id already exists', () => {
    const locations = freezeLocations([makeLocation()]);
    const duplicate = makeLocation({
      name: 'Duplicate',
      units: 'imperial',
    });

    const result = savedReducer(locations, {
      type: 'add',
      savedLocation: duplicate,
    });

    expect(result).toBe(locations);
    expect(result).toHaveLength(1);
  });
});

describe('savedReducer: remove', () => {
  it('removes only the location with the matching id', () => {
    const megaton = makeLocation();
    const diamondCity = makeLocation({}, makeReport(diamondCityOverrides));
    const locations = freezeLocations([megaton, diamondCity]);

    const result = savedReducer(locations, {
      type: 'remove',
      id: megaton.id,
    });

    expect(result).toEqual([diamondCity]);
    expect(result[0]).toBe(diamondCity);
    expect(locations).toHaveLength(2);
  });

  it('preserves the contents when the id does not exist', () => {
    const locations = freezeLocations([makeLocation()]);

    const result = savedReducer(locations, {
      type: 'remove',
      id: 'unknown',
    });

    expect(result).toEqual(locations);
    expect(result[0]).toBe(locations[0]);
  });
});

describe('savedReducer: refresh', () => {
  it.each(nonLoadingStatuses)('transitions %s to loading and clears the error', (status) => {
    const megaton = makeLocation({
      status,
      ...(status === 'error' ? { error: 'Radio lost' } : {}),
    });

    const diamondCity = makeLocation({}, makeReport(diamondCityOverrides));
    const locations = freezeLocations([megaton, diamondCity]);

    const result = savedReducer(locations, {
      type: 'refresh',
      id: megaton.id,
    });

    expect(result[0]?.status).toBe('loading');
    expect(result[0]).not.toHaveProperty('error');
    expect(result[0]?.weather).toBe(megaton.weather);
    expect(result[0]?.weather?.fetchedAt).toBe(1000);
    expect(result[0]?.units).toBe(megaton.units);
    expect(result[0]).not.toBe(megaton);
    expect(result[1]).toBe(diamondCity);
    expect(megaton.status).toBe(status);
  });
});

describe('savedReducer: refresh guards', () => {
  it('preserves the location object if it is already loading', () => {
    const megaton = makeLocation({ status: 'loading' });
    const locations = freezeLocations([megaton]);

    const result = savedReducer(locations, {
      type: 'refresh',
      id: megaton.id,
    });

    expect(result[0]).toBe(megaton);
  });

  it('ignores a refresh for an unknown id', () => {
    const locations = freezeLocations([makeLocation()]);

    const result = savedReducer(locations, {
      type: 'refresh',
      id: 'unknown',
    });

    expect(result).toEqual(locations);
    expect(result[0]).toBe(locations[0]);
  });
});

describe('savedReducer: success', () => {
  it('updates weather and fetchedAt without changing other locations', () => {
    const megaton = makeLocation({ status: 'loading' });
    const diamondCity = makeLocation({}, makeReport(diamondCityOverrides));
    const locations = freezeLocations([megaton, diamondCity]);

    const report = makeReport({
      temperature: 34,
      weather: 'Clear',
      wind: 10,
      threats: [],
    });

    const result = savedReducer(locations, {
      type: 'success',
      id: megaton.id,
      report,
      fetchedAt: 2000,
    });

    expect(result[0]?.status).toBe('success');
    expect(result[0]?.weather).toEqual({
      temperature: 34,
      weather: 'Clear',
      wind: 10,
      visibility: 5,
      radiation: 18,
      contamination: 37,
      threats: [],
      fetchedAt: 2000,
    });

    expect(result[0]?.units).toBe('metric');
    expect(result[0]).not.toHaveProperty('error');
    expect(result[0]).not.toBe(megaton);
    expect(result[1]).toBe(diamondCity);
    expect(megaton.weather?.fetchedAt).toBe(1000);
  });
});

describe('savedReducer: success guards', () => {
  it.each(nonLoadingStatuses)('ignores a success when status is %s', (status) => {
    const location = makeLocation({ status });

    const result = savedReducer(freezeLocations([location]), {
      type: 'success',
      id: location.id,
      report: makeReport(),
      fetchedAt: 2000,
    });

    expect(result[0]).toBe(location);
  });

  it('ignores a success for a removed location', () => {
    const other = makeLocation({}, makeReport(diamondCityOverrides));

    const result = savedReducer(freezeLocations([other]), {
      type: 'success',
      id: 'megaton',
      report: makeReport(),
      fetchedAt: 2000,
    });

    expect(result).toEqual([other]);
    expect(result[0]).toBe(other);
  });
});

describe('savedReducer: error', () => {
  it('stores the error without losing data or changing other locations', () => {
    const megaton = makeLocation({ status: 'loading' });
    const diamondCity = makeLocation({}, makeReport(diamondCityOverrides));
    const locations = freezeLocations([megaton, diamondCity]);

    const result = savedReducer(locations, {
      type: 'error',
      id: megaton.id,
      message: 'Radio contact lost.',
    });

    expect(result[0]?.status).toBe('error');
    expect(result[0]?.error).toBe('Radio contact lost.');
    expect(result[0]?.weather).toBe(megaton.weather);
    expect(result[0]?.weather?.fetchedAt).toBe(1000);
    expect(result[0]).not.toBe(megaton);
    expect(result[1]).toBe(diamondCity);
    expect(megaton.status).toBe('loading');
  });
});

describe('savedReducer: error guards', () => {
  it.each(nonLoadingStatuses)('ignores an error when status is %s', (status) => {
    const location = makeLocation({ status });

    const result = savedReducer(freezeLocations([location]), {
      type: 'error',
      id: location.id,
      message: 'Late error',
    });

    expect(result[0]).toBe(location);
  });

  it('ignores an error for a removed location', () => {
    const other = makeLocation({}, makeReport(diamondCityOverrides));

    const result = savedReducer(freezeLocations([other]), {
      type: 'error',
      id: 'megaton',
      message: 'Late error',
    });

    expect(result).toEqual([other]);
    expect(result[0]).toBe(other);
  });
});
