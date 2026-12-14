import { describe, expect, it } from 'vitest';
import { initSaved } from './savedReducer';
import { freezeLocations, makeLocation, makeReport } from '../../test/fixtures';

const statuses = ['idle', 'loading', 'success', 'error'] as const;

describe('initSaved: normalization', () => {
  it.each(statuses)('resets %s to idle', (status) => {
    const location = makeLocation({
      status,
      ...(status === 'error' ? { error: 'Old error' } : {}),
    });

    const locations = freezeLocations([location]);
    const result = initSaved(locations);

    expect(result[0]?.status).toBe('idle');
    expect(result[0]).not.toHaveProperty('error');
    expect(location.status).toBe(status);
    expect(result[0]).not.toBe(location);
  });

  it('normalizes every location, including one without weather', () => {
    const megaton = makeLocation({ status: 'loading' });

    const { weather: _weather, ...diamondCity } = makeLocation(
      { status: 'error', error: 'Old error' },
      makeReport({
        id: 'diamond-city',
        name: 'Diamond City',
      }),
    );

    const locations = freezeLocations([megaton, diamondCity]);
    const result = initSaved(locations);

    expect(result[0]?.status).toBe('idle');
    expect(result[1]?.status).toBe('idle');
    expect(result[1]).not.toHaveProperty('error');
    expect(result[1]).not.toHaveProperty('weather');
  });

  it('returns an empty array for an empty list', () => {
    expect(initSaved([])).toEqual([]);
  });
});

describe('initSaved: data preservation', () => {
  it('preserves stored sector metadata and units', () => {
    const location = makeLocation({ status: 'loading' }, makeReport({ units: 'imperial' }));

    const result = initSaved(freezeLocations([location]));

    expect(result[0]).toMatchObject({
      id: location.id,
      name: location.name,
      region: location.region,
      code: location.code,
      units: 'imperial',
    });
  });

  it('preserves weather and its timestamp', () => {
    const location = makeLocation({ status: 'loading' });

    const result = initSaved(freezeLocations([location]));

    expect(result[0]?.weather).toBe(location.weather);
    expect(result[0]?.weather?.fetchedAt).toBe(1000);
  });
});
